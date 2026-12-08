import {
  AutonomiClient,
  getBrowserCapabilities,
} from "@withautonomi/ant-browser-sdk";

const button = document.querySelector("#download");
const status = document.querySelector("#status");
const image = document.querySelector("#preview");
let imageUrl;

button.addEventListener("click",  async function() {
  button.disabled = true;
  const address = this.dataset.address;
  console.log(address);

  let client;
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort(new Error("Download timed out after three minutes."));
  }, 180_000);

  try {
    const support = getBrowserCapabilities().operations.download;
    if (!support.available) {
      throw new Error(`Missing browser features: ${support.missing.join(", ")}`);
    }

    status.textContent = "Connecting to Autonomi…";
    client = await AutonomiClient.connect({ signal: controller.signal });

    status.textContent = "Downloading Lucky…";
    const result = await client.download(address, { signal: controller.signal });

    // This example"s known file is a JPEG. Its address does not supply a MIME type.
    const blob = new Blob([result.bytes], { type: "image/jpeg" });
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = URL.createObjectURL(blob);
    image.src = imageUrl;
    image.hidden = false;
    status.textContent = `Downloaded ${result.bytes.length} bytes.`;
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
