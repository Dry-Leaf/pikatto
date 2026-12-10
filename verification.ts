import _ from "lodash";
import ky from "ky";
import { remote } from "parse-torrent";
import { randomInt } from "crypto";
import { createHash } from "node:crypto";
import { RestClient } from "@withautonomi/antd";

type DiscoveredClient = ReturnType<typeof RestClient.autoDiscover>;

let cachedClient: DiscoveredClient | null = null;

function getAutoDiscoveredClient(): DiscoveredClient {
  if (!cachedClient) {
    try {
      cachedClient = RestClient.autoDiscover();
    } catch (err) {
      cachedClient = null;
      throw err;
    }
  }
  return cachedClient;
}

function getProportionalIndices(arr: any[], pieceLength: number): number[] {
  const totalLength = arr.length;
  if (totalLength === 0) return [];

  //balancing piece count and size
  const count = Math.min(
    arr.length,
    Math.max(1, Math.round(Math.sqrt(arr.length) / (pieceLength / 102400)))
  );
  const indices: number[] = Array.from({ length: totalLength }, (_, i) => i);

  // Fisher-Yates shuffle restricted to the "count" we need
  for (let i = 0; i < count; i++) {
    const j = randomInt(i, totalLength - i);
    // Swap elements at i and j
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, count);
}

async function getRangeFromAutonomi(address: string, selections: number[], pieceCount: number,
  pieceLength: number, lastPieceLength: number): Promise<string[]> {
  try {
    const { client, url } = getAutoDiscoveredClient();

    const health = await client.health();

    return Promise.all(selections.map(async (selection) => {
      let pieceSize = pieceLength;
      if (selection == (pieceCount - 1)) {
        pieceSize = lastPieceLength;
      }

      // Perform partial read
      try {
        const response = await ky(`${url}/v1/data/public/${address}/stream`, {
          headers: {
            Range: `bytes=${pieceLength * selection}-${pieceLength * selection + (pieceSize - 1)}`,
          },
        });

        const bytes = await response.bytes();
        // Calculate SHA-1 hash
        const hash = createHash("sha1").update(bytes).digest("hex");
        return hash;
      } catch (error) {
        console.error("Download failed:", error instanceof Error ? error.message : error);
        return "";
      }
    }));

  } catch (error) {
    console.error("Download failed:", error instanceof Error ? error.message : error);
    return [];
  }
}

export async function verifyPublicAddress(torrentFileLink: string, publicAddress: string): Promise<any> {
  // todo: account for last piece length being different
  // todo: add domain white
  // todo: remove 0x from publicAddress if present

  try {
    const torrentData: Record<string, any> = await new Promise((resolve, reject) => {
      remote(torrentFileLink, { timeout: 60 * 1000 }, (err: Error, parsedTorrent: Record<string, any>) => {
        if (err) {
          reject(err);
        } else {
          resolve(parsedTorrent);
        }
      });
    });

    //console.log(torrentData);

    const pieces = torrentData["pieces"];

    const pieceLength = torrentData["pieceLength"];

    const lastPieceLength = torrentData["lastPieceLength"];

    const selected =  getProportionalIndices(pieces, torrentData["pieceLength"]);

    const torrentHashes = selected.map(selection => pieces[selection]);

    //console.log(torrentHashes);

    const autonomiHashes = await getRangeFromAutonomi(publicAddress, selected, pieces.length, pieceLength, lastPieceLength);

    //console.log(autonomiHashes);

    if (_.isEqual(torrentHashes, autonomiHashes)) {
      const filename = torrentData["name"];
      const timestamp = Math.floor(new Date(torrentData["created"]).getTime() / 1000);
      const infoHash = torrentData["infoHash"];

      const { client: _, url } = getAutoDiscoveredClient();

      const response = await ky.post(`${url}/v1/manifests/build`, {
        json: {
          torrent_info_hashes: [
              infoHash
          ],
          entries: [
            {
              path: filename,
              "address": publicAddress,
            },
          ],
        },
      });

      const manifest_resp: Record<string, any> = await response.json();
      return { "filename": filename, "timestamp": timestamp, "manifest_link": manifest_resp["link"] };
    };
  } catch (error) {
    console.error("Verification failed:", error instanceof Error ? error.message : error);
    return false;
  }
}
