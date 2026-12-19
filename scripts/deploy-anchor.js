const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const manifestPath = path.join(__dirname, "..", "assignment-2.6", "anchor-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  if (!manifest.cid) throw new Error("Missing CID in anchor-manifest.json");

  const sha256Hash = "0x" + manifest.sha256;
  const Anchor = await hre.ethers.getContractFactory("AssignmentAnchor");
  const anchor = await Anchor.deploy(manifest.cid, sha256Hash, manifest.keccak256);
  await anchor.waitForDeployment();

  const address = await anchor.getAddress();
  const network = await hre.ethers.provider.getNetwork();
  const result = {
    contract: "AssignmentAnchor",
    address,
    cid: manifest.cid,
    sha256Hash,
    keccak256Hash: manifest.keccak256,
    networkName: hre.network.name,
    chainId: network.chainId.toString(),
    deployer: (await hre.ethers.getSigners())[0].address,
    deploymentTx: anchor.deploymentTransaction().hash
  };

  const outputPath = path.join(__dirname, "..", "assignment-2.6", "anchor-deployment.json");
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
