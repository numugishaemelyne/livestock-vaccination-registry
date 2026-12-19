const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AssignmentAnchor", function () {
  const cid = "QmeqVbcgBRGdrLsyCqnzi8JsCMzbXCXYnzi7sqKDqTkPFz";
  const sha256Hash = "0x" + "3e733c4978b83e9a57ded0f61ec94870c5ea050f14deb38cc2894b1c39a755fc";
  const keccak256Hash = "0x9251ef8a303bae9568b586ff8627b359b5761560b38320e95cb1849e4768fcd6";

  let anchor;
  let owner;
  let other;

  beforeEach(async function () {
    [owner, other] = await ethers.getSigners();
    const Anchor = await ethers.getContractFactory("AssignmentAnchor");
    anchor = await Anchor.deploy(cid, sha256Hash, keccak256Hash);
    await anchor.waitForDeployment();
  });

  it("stores the initial owner and anchor values", async function () {
    expect(await anchor.owner()).to.equal(owner.address);
    expect(await anchor.cid()).to.equal(cid);
    expect(await anchor.sha256Hash()).to.equal(sha256Hash);
    expect(await anchor.keccak256Hash()).to.equal(keccak256Hash);
  });

  it("returns all anchor values through getAnchor", async function () {
    expect(await anchor.getAnchor()).to.deep.equal([cid, sha256Hash, keccak256Hash]);
  });

  it("rejects an empty CID during deployment", async function () {
    const Anchor = await ethers.getContractFactory("AssignmentAnchor");
    await expect(Anchor.deploy("", sha256Hash, keccak256Hash))
      .to.be.revertedWithCustomError(Anchor, "EmptyCID");
  });

  it("allows the owner to update the anchor", async function () {
    const newCid = "QmNewAnchorCID";
    await expect(anchor.setAnchor(newCid, sha256Hash, keccak256Hash))
      .to.emit(anchor, "AnchorSet")
      .withArgs(newCid, sha256Hash, keccak256Hash, owner.address);

    expect(await anchor.cid()).to.equal(newCid);
  });

  it("blocks non-owners from updating the anchor", async function () {
    await expect(anchor.connect(other).setAnchor("QmOther", sha256Hash, keccak256Hash))
      .to.be.revertedWithCustomError(anchor, "NotOwner");
  });

  it("rejects an empty CID", async function () {
    await expect(anchor.setAnchor("", sha256Hash, keccak256Hash))
      .to.be.revertedWithCustomError(anchor, "EmptyCID");
  });
});
