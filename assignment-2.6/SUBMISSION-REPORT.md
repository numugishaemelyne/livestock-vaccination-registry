# Assignment 2.6 Submission Report

## Status

Completed: sample document upload, CID generation, SHA-256 hash, Keccak-256 hash, AES-256-GCM encryption, on-chain anchor deployment, and on-chain verification.

## IPFS Anchor

- CID: `QmeqVbcgBRGdrLsyCqnzi8JsCMzbXCXYnzi7sqKDqTkPFz`
- IPFS URL: https://ipfs.io/ipfs/QmeqVbcgBRGdrLsyCqnzi8JsCMzbXCXYnzi7sqKDqTkPFz
- Upload endpoint: `https://api.thegraph.com/ipfs/api/v0/add`

## Hashes

- SHA-256: `3e733c4978b83e9a57ded0f61ec94870c5ea050f14deb38cc2894b1c39a755fc`
- Keccak-256: `0x9251ef8a303bae9568b586ff8627b359b5761560b38320e95cb1849e4768fcd6`

## Encryption

- Algorithm: AES-256-GCM
- Format: 12-byte IV + 16-byte GCM tag + ciphertext
- Verification: encrypted copy decrypted successfully and matched the original document

## On-Chain Anchor

- Contract: `AssignmentAnchor`
- Local network chain ID: `31337`
- Contract address: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- Deployment transaction: `0xaa01d22f0a36ba4ed7f90591f19b265e9272528edd4e42af4c529b19e4e62fec`
- Deployer: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`

The on-chain verification confirmed:

- CID matches
- SHA-256 matches
- Keccak-256 matches

## Automated Tests

Run:

```shell
npx hardhat test
```

The combined LivestockVaccinationRegistry and AssignmentAnchor suites pass 21 tests.

## Repository

https://github.com/numugishaemelyne/livestock-vaccination-registry
