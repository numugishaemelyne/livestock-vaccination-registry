Livestock Vaccination Registry (Audited)

A Hardhat smart contract project for recording, verifying, and revoking livestock vaccination certificates, audited and remediated for Session 3.5 – Smart Contract Security Audit.

Overview

LivestockVaccinationRegistry.sol stores tamper-evident vaccination records indexed by a unique bytes32 record ID. Each record tracks the animal tag, species, vaccine type, issuing clinic address, issuance timestamp, revocation flag, and an explicit existence flag.

Core Functions

• addIssuer(address issuer) — Authorizes a veterinary wallet (onlyOwner).
• removeIssuer(address issuer) — Revokes authorization from an issuer wallet (onlyOwner).
• issueRecord(bytes32 recordId, string animalTag, string species, string vaccineType) — Issues a new vaccination record (onlyIssuer).
• revokeRecord(bytes32 recordId) — Revokes an existing record (restricted to the original record.issuer or the contract owner).
• getRecord(bytes32 recordId) — Returns the full VaccinationRecord struct.
• isValid(bytes32 recordId) — Returns true only if the record exists and has not been revoked.

Session 3.5 Audit Remediations

1. Restricted Record Revocation (Medium): Updated revokeRecord so only the original issuing clinic (record.issuer) or the contract owner can revoke a certificate, preventing cross-issuer interference.
2. Explicit Existence Sentinel (Medium): Added bool exists (packed into the existing storage slot) to replace strict issuedAt == 0 timestamp comparisons flagged by Slither.
3. Compiler Pragma, Gas & NatSpec (Low/Informational): Upgraded pragma to ^0.8.24, marked owner as immutable, and added complete NatSpec documentation (verified with 0 Slither findings and 0 Solhint errors).

Verification Commands

bash
npx hardhat compile
npx hardhat test
Use code with caution.
(All 23 tests pass, including regression tests for cross-issuer revocation protection and explicit existence tracking.)