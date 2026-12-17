const fs = require("fs");
const path = require("path");

async function main() {
  const directory = __dirname;
  const filePath = path.join(directory, "sample-document.txt");
  const manifestPath = path.join(directory, "anchor-manifest.json");
  const endpoints = [
    "https://ipfs.infura.io:5001/api/v0/add",
    "https://api.thegraph.com/ipfs/api/v0/add",
    "https://upload.ipfs.io/api/v0/add"
  ];

  const file = new Blob([fs.readFileSync(filePath)], { type: "text/plain" });
  const form = new FormData();
  form.append("file", file, path.basename(filePath));

  let result;
  let successEndpoint;
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, { method: "POST", body: form.clone ? form.clone() : form });
      const text = await response.text();
      if (!response.ok) throw new Error(text || `HTTP ${response.status}`);
      result = JSON.parse(text.trim().split("\n").pop());
      successEndpoint = endpoint;
      break;
    } catch (error) {
      console.error(`${endpoint}: ${error.message}`);
    }
  }

  if (!result?.Hash) {
    throw new Error("No IPFS upload endpoint accepted the file. Configure a local Kubo node or add Pinata/Web3.Storage credentials.");
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.cid = result.Hash;
  manifest.ipfsUrl = `https://ipfs.io/ipfs/${result.Hash}`;
  manifest.uploadEndpoint = successEndpoint;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(JSON.stringify({ cid: result.Hash, ipfsUrl: manifest.ipfsUrl }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
