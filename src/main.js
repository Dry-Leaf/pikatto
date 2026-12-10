import {
  AutonomiClient,
  getBrowserCapabilities,
} from "@withautonomi/ant-browser-sdk";

const button = document.querySelector("#download");
const status = document.querySelector("#status");

button.addEventListener("click",  async function() {
  button.disabled = true;
  const address = this.dataset.address;
  const filename = this.dataset.filename;
  console.log(filename);

  let client;
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort(new Error("Download timed out after three minutes."));
  }, 180_000);

  try {
    const support = getBrowserCapabilities().operations.streamAndSave;
    if (!support.available) {
      throw new Error(`Missing browser features: ${support.missing.join(", ")}`);
    }

    status.textContent = "Connecting to Autonomi…";
    client = await AutonomiClient.connect({ signal: controller.signal });

    status.textContent = "Downloading file…";

    const result = await client.streamAndSave(address, {
      suggestedName: filename,
      signal: controller.signal,
      onProgress: (event) => { if (event.unit === "bytes") status.textContent = `Saved ${event.completed}/${event.total} bytes`; },
    });

    status.textContent = `Download complete.`;
  } catch (error) {
    status.textContent = `Download failed: ${
      error instanceof Error ? error.message : String(error)
    }`;
    console.error(error);
  } finally {
    clearTimeout(timeout);
    client?.close();
    button.disabled = false;
  }
});
