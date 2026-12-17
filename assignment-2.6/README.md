# Assignment 2.6 - Anchor a File

## Contents

- `sample-document.txt`: sample document used as the anchor
- `sample-document.txt.enc`: AES-256-GCM encrypted copy
- `anchor.key`: 256-bit encryption key used only for the round trip and verification
- `anchor-manifest.json`: SHA-256, Keccak-256, encryption, and CID metadata
- `prepare-anchor.js`: creates hashes and encrypted file
- `verify-anchor.js`: decrypts and verifies both hash values

## Run

```shell
npx hardhat run assignment-2.6/prepare-anchor.js
npx hardhat run assignment-2.6/verify-anchor.js
```

Do not publish `anchor.key` with a public artifact in a real production system. It is retained here so the encrypted sample can be verified and explained for this assignment.
