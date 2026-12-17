const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");

async function main() {
  const directory = __dirname;
  const inputPath = path.join(directory, "sample-document.txt");
  const encryptedPath = path.join(directory, "sample-document.txt.enc");
  const keyPath = path.join(directory, "anchor.key");
  const manifestPath = path.join(directory, "anchor-manifest.json");

  const original = fs.readFileSync(inputPath);
  const sha256 = crypto.createHash("sha256").update(original).digest("hex");
  const keccak256 = ethers.keccak256(original);

  let key;
  if (fs.existsSync(keyPath)) {
    key = Buffer.from(fs.readFileSync(keyPath, "utf8"), "hex");
  } else {
    key = crypto.randomBytes(32);
    fs.writeFileSync(keyPath, key.toString("hex"), { mode: 0o600 });
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(original), cipher.final()]);
  const tag = cipher.getAuthTag();
  fs.writeFileSync(encryptedPath, Buffer.concat([iv, tag, ciphertext]));

  const manifest = {
    file: "sample-document.txt",
    encryptedFile: "sample-document.txt.enc",
    sha256,
    keccak256,
    encryption: "AES-256-GCM",
    keyFile: "anchor.key",
    ivAndTagFormat: "12-byte IV + 16-byte GCM tag + ciphertext",
    cid: null
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
