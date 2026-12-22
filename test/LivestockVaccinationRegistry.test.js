const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LivestockVaccinationRegistry", function () {
  let registry;
  let owner;
  let vet;
  let other;
  let recordId;
  let secondId;

  beforeEach(async function () {
    [owner, vet, other] = await ethers.getSigners();
    recordId = ethers.keccak256(ethers.toUtf8Bytes("VAC-RW-2026-001"));
    secondId = ethers.keccak256(ethers.toUtf8Bytes("VAC-RW-2026-002"));

    const Registry = await ethers.getContractFactory("LivestockVaccinationRegistry");
    registry = await Registry.deploy();
    await registry.waitForDeployment();
  });

  it("sets the deployer as owner and issuer", async function () {
    expect(await registry.owner()).to.equal(owner.address);
    expect(await registry.issuers(owner.address)).to.equal(true);
  });

  it("allows the owner to add an issuer", async function () {
    await expect(registry.addIssuer(vet.address))
      .to.emit(registry, "IssuerAdded")
      .withArgs(vet.address);
    expect(await registry.issuers(vet.address)).to.equal(true);
  });

  it("allows the owner to remove an issuer", async function () {
    await registry.addIssuer(vet.address);
    await expect(registry.removeIssuer(vet.address))
      .to.emit(registry, "IssuerRemoved")
      .withArgs(vet.address);
    expect(await registry.issuers(vet.address)).to.equal(false);
  });

  it("reverts addIssuer for a zero address", async function () {
    await expect(registry.addIssuer(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(registry, "ZeroAddress");
  });

  it("reverts addIssuer for an existing issuer", async function () {
    await expect(registry.addIssuer(owner.address))
      .to.be.revertedWithCustomError(registry, "AlreadyIssuer");
  });

  it("reverts removeIssuer for a zero address", async function () {
    await expect(registry.removeIssuer(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(registry, "ZeroAddress");
  });

  it("reverts removeIssuer for an unknown issuer", async function () {
    await expect(registry.removeIssuer(vet.address))
      .to.be.revertedWithCustomError(registry, "IssuerNotFound");
  });

  it("blocks non-owner issuer management", async function () {
    await expect(registry.connect(other).addIssuer(vet.address))
      .to.be.revertedWithCustomError(registry, "NotOwner");
  });

  it("saves and retrieves a vaccination record with explicit exists flag", async function () {
    await registry.addIssuer(vet.address);
    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");

    const record = await registry.getRecord(recordId);
    expect(record.recordId).to.equal(recordId);
    expect(record.animalTag).to.equal("TAG-1042");
    expect(record.species).to.equal("Cattle");
    expect(record.vaccineType).to.equal("FMD-Trivalent");
    expect(record.issuer).to.equal(vet.address);
    expect(record.revoked).to.equal(false);
    expect(record.exists).to.equal(true);
  });

  it("emits RecordIssued when a record is issued", async function () {
    await registry.addIssuer(vet.address);
    await expect(registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent"))
      .to.emit(registry, "RecordIssued")
      .withArgs(recordId, "TAG-1042", vet.address);
  });

  it("blocks unauthorized wallets from issuing records", async function () {
    await expect(registry.connect(other).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent"))
      .to.be.revertedWithCustomError(registry, "NotIssuer");
  });

  it("blocks removed issuers from issuing records", async function () {
    await registry.addIssuer(vet.address);
    await registry.removeIssuer(vet.address);
    await expect(registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent"))
      .to.be.revertedWithCustomError(registry, "NotIssuer");
  });

  it("rejects blank record fields and duplicate IDs", async function () {
    await registry.addIssuer(vet.address);
    await expect(registry.connect(vet).issueRecord(ethers.ZeroHash, "TAG-1042", "Cattle", "FMD-Trivalent"))
      .to.be.revertedWithCustomError(registry, "EmptyField");

    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");
    await expect(registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent"))
      .to.be.revertedWithCustomError(registry, "RecordAlreadyExists");
  });

  it("revokes a record and emits RecordRevoked", async function () {
    await registry.addIssuer(vet.address);
    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");

    await expect(registry.connect(vet).revokeRecord(recordId))
      .to.emit(registry, "RecordRevoked")
      .withArgs(recordId, vet.address);

    const record = await registry.getRecord(recordId);
    expect(record.revoked).to.equal(true);
    expect(await registry.isValid(recordId)).to.equal(false);
  });

  it("blocks a different issuer from revoking another issuer's record", async function () {
    await registry.addIssuer(vet.address);
    await registry.addIssuer(other.address);
    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");

    await expect(registry.connect(other).revokeRecord(recordId))
      .to.be.revertedWithCustomError(registry, "NotAuthorizedToRevoke");
    expect(await registry.isValid(recordId)).to.equal(true);
  });

  it("allows the contract owner to revoke any record for administrative oversight", async function () {
    await registry.addIssuer(vet.address);
    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");

    await expect(registry.connect(owner).revokeRecord(recordId))
      .to.emit(registry, "RecordRevoked")
      .withArgs(recordId, owner.address);
    expect(await registry.isValid(recordId)).to.equal(false);
  });

  it("handles unknown, already revoked, and valid status cases", async function () {
    await expect(registry.getRecord(secondId))
      .to.be.revertedWithCustomError(registry, "RecordNotFound");
    expect(await registry.isValid(secondId)).to.equal(false);

    await registry.addIssuer(vet.address);
    await registry.connect(vet).issueRecord(recordId, "TAG-1042", "Cattle", "FMD-Trivalent");
    expect(await registry.isValid(recordId)).to.equal(true);

    await registry.connect(vet).revokeRecord(recordId);
    await expect(registry.connect(vet).revokeRecord(recordId))
      .to.be.revertedWithCustomError(registry, "AlreadyRevoked");
  });
});
