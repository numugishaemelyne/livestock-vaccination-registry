// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract LivestockVaccinationRegistry {
    struct VaccinationRecord {
        bytes32 recordId;
        string animalTag;
        string species;
        string vaccineType;
        address issuer;
        uint64 issuedAt;
        bool revoked;
    }

    address public owner;
    mapping(address => bool) public issuers;
    mapping(bytes32 => VaccinationRecord) public records;

    event IssuerAdded(address indexed issuer);
    event IssuerRemoved(address indexed issuer);
    event RecordIssued(bytes32 indexed recordId, string animalTag, address indexed issuer);
    event RecordRevoked(bytes32 indexed recordId, address indexed issuer);

    error NotOwner();
    error NotIssuer();
    error ZeroAddress();
    error AlreadyIssuer();
    error IssuerNotFound();
    error EmptyField();
    error RecordAlreadyExists();
    error RecordNotFound();
    error AlreadyRevoked();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyIssuer() {
        if (!issuers[msg.sender]) revert NotIssuer();
        _;
    }

    constructor() {
        owner = msg.sender;
        issuers[msg.sender] = true;
        emit IssuerAdded(msg.sender);
    }

    function addIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert ZeroAddress();
        if (issuers[issuer]) revert AlreadyIssuer();

        issuers[issuer] = true;
        emit IssuerAdded(issuer);
    }

    function removeIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert ZeroAddress();
        if (!issuers[issuer]) revert IssuerNotFound();

        issuers[issuer] = false;
        emit IssuerRemoved(issuer);
    }

    function issueRecord(
        bytes32 recordId,
        string calldata animalTag,
        string calldata species,
        string calldata vaccineType
    ) external onlyIssuer {
        if (
            recordId == bytes32(0) ||
            bytes(animalTag).length == 0 ||
            bytes(species).length == 0 ||
            bytes(vaccineType).length == 0
        ) revert EmptyField();
        if (records[recordId].issuedAt != 0) revert RecordAlreadyExists();

        records[recordId] = VaccinationRecord({
            recordId: recordId,
            animalTag: animalTag,
            species: species,
            vaccineType: vaccineType,
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            revoked: false
        });

        emit RecordIssued(recordId, animalTag, msg.sender);
    }

    function revokeRecord(bytes32 recordId) external onlyIssuer {
        VaccinationRecord storage record = records[recordId];
        if (record.issuedAt == 0) revert RecordNotFound();
        if (record.revoked) revert AlreadyRevoked();

        record.revoked = true;
        emit RecordRevoked(recordId, msg.sender);
    }

    function getRecord(bytes32 recordId)
        external
        view
        returns (VaccinationRecord memory)
    {
        if (records[recordId].issuedAt == 0) revert RecordNotFound();
        return records[recordId];
    }

    function isValid(bytes32 recordId) external view returns (bool) {
        VaccinationRecord storage record = records[recordId];
        return record.issuedAt != 0 && !record.revoked;
    }
}
