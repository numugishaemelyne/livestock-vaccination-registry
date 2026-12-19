const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const directory = path.join(__dirname, "..", "assignment-2.6");
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, "anchor-manifest.json"), "utf8"));
  const deployment = JSON.parse(fs.readFileSync(path.join(directory, "anchor-deployment.json"), "utf8"));

  const original = fs.readFileSync(path.join(directory, manifest.file));
  const sha256 = "0x" + crypto.createHash("sha256").update(original).digest("hex");
  const keccak256 = hre.ethers.keccak256(original);

  const anchor = await hre.ethers.getContractAt("AssignmentAnchor", deployment.address);
  const stored = await anchor.getAnchor();

  const shaMatches = sha256 === stored[1] && sha256 === deployment.sha256Hash;
  const keccakMatches = keccak256 === stored[2] && keccak256 === deployment.keccak256Hash;
  const cidMatches = manifest.cid === stored[0] && manifest.cid === deployment.cid;

  const report = {
    address: deployment.address,
    cidMatches,
    sha256Matches: shaMatches,
    keccak256Matches: keccakMatches,
    onChainCID: stored[0],
    onChainSHA256: stored[1],
    onChainKeccak256: stored[2],
    localSHA256: sha256,
    localKeccak256: keccak256
  };

  console.log(JSON.stringify(report, null, 2));
  if (!cidMatches || !shaMatches || !keccakMatches) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
