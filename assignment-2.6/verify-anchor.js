const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");

async function main() {
  const directory = __dirname;
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, "anchor-manifest.json"), "utf8"));
  const input = fs.readFileSync(path.join(directory, manifest.file));
  const encrypted = fs.readFileSync(path.join(directory, manifest.encryptedFile));
  const key = Buffer.from(fs.readFileSync(path.join(directory, manifest.keyFile), "utf8"), "hex");

  const sha256 = crypto.createHash("sha256").update(input).digest("hex");
  const keccak256 = ethers.keccak256(input);

  const iv = encrypted.subarray(0, 12);
  const tag = encrypted.subarray(12, 28);
  const ciphertext = encrypted.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  const hashesMatch = sha256 === manifest.sha256 && keccak256 === manifest.keccak256;
  const encryptionVerified = decrypted.equals(input);

  console.log(JSON.stringify({
    cid: manifest.cid,
    sha256,
    keccak256,
    hashesMatch,
    encryptedRoundTripVerified: encryptionVerified
  }, null, 2));

  if (!hashesMatch || !encryptionVerified) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
