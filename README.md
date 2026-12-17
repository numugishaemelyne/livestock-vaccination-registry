# Livestock Vaccination Registry

A Hardhat smart contract project for recording and revoking livestock vaccination records.

## Contract

`LivestockVaccinationRegistry.sol` stores a unique vaccination record for each 32-byte record ID. Each record contains an animal tag, species, vaccine type, issuer wallet, timestamp, and revocation status.

The contract owner can add and remove authorized issuer wallets. Issuers can issue or revoke records.

## Key Functions

- `addIssuer(address issuer)` - authorizes a vet wallet
- `removeIssuer(address issuer)` - removes vet authorization
- `issueRecord(bytes32 recordId, string animalTag, string species, string vaccineType)` - creates a record
- `revokeRecord(bytes32 recordId)` - revokes a record
- `getRecord(bytes32 recordId)` - returns a complete vaccination record
- `isValid(bytes32 recordId)` - checks whether a record exists and is not revoked

## Commands

Compile the contract:

```shell
npx hardhat compile
```

Run the automated tests:

```shell
npx hardhat test
```

Run Solidity coverage:

```shell
npx hardhat coverage
```
