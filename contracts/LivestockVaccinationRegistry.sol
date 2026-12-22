// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title LivestockVaccinationRegistry
/// @author NUMUGISHA Marie Emelyne
/// @notice Tamper-evident registry for issuing, verifying, and revoking livestock vaccination records.
contract LivestockVaccinationRegistry {
    struct VaccinationRecord {
        bytes32 recordId;
        string animalTag;
        string species;
        string vaccineType;
        address issuer;
        uint64 issuedAt;
        bool revoked;
        bool exists;
    }

    /// @notice Contract administrator authorized to manage issuers and oversee revocations.
    address public immutable owner;

    /// @notice Mapping of approved veterinary issuers.
    mapping(address => bool) public issuers;

    /// @notice Mapping of record IDs to vaccination records.
    mapping(bytes32 => VaccinationRecord) public records;

    /// @notice Emitted when a new issuer is authorized.
    /// @param issuer Address granted issuer permissions.
    event IssuerAdded(address indexed issuer);

    /// @notice Emitted when an existing issuer is removed.
    /// @param issuer Address revoked from issuer permissions.
    event IssuerRemoved(address indexed issuer);

    /// @notice Emitted when a new vaccination record is created.
    /// @param recordId Unique identifier of the vaccination record.
    /// @param animalTag Ear-tag or livestock identifier.
    /// @param issuer Address of the issuer who created the record.
    event RecordIssued(bytes32 indexed recordId, string animalTag, address indexed issuer);

    /// @notice Emitted when a vaccination record is revoked.
    /// @param recordId Unique identifier of the revoked record.
    /// @param issuer Address that executed the revocation.
    event RecordRevoked(bytes32 indexed recordId, address indexed issuer);

    error NotOwner();
    error NotIssuer();
    error NotAuthorizedToRevoke();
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

    /// @notice Initializes the deployer as the immutable owner and initial authorized issuer.
    constructor() {
        owner = msg.sender;
        issuers[msg.sender] = true;
        emit IssuerAdded(msg.sender);
    }

    /// @notice Authorizes a new veterinary issuer.
    /// @param issuer Address to grant issuer permissions.
    function addIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert ZeroAddress();
        if (issuers[issuer]) revert AlreadyIssuer();

        issuers[issuer] = true;
        emit IssuerAdded(issuer);
    }

    /// @notice Revokes permissions from an active issuer.
    /// @param issuer Address to remove from authorized issuers.
    function removeIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) revert ZeroAddress();
        if (!issuers[issuer]) revert IssuerNotFound();

        issuers[issuer] = false;
        emit IssuerRemoved(issuer);
    }

    /// @notice Issues a new livestock vaccination record.
    /// @param recordId Unique bytes32 identifier for the record.
    /// @param animalTag Livestock tag identifier.
    /// @param species Animal species (e.g., Cattle, Goat).
    /// @param vaccineType Vaccine administered.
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
        if (records[recordId].exists) revert RecordAlreadyExists();

        records[recordId] = VaccinationRecord({
            recordId: recordId,
            animalTag: animalTag,
            species: species,
            vaccineType: vaccineType,
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            revoked: false,
            exists: true
        });

        emit RecordIssued(recordId, animalTag, msg.sender);
    }

    /// @notice Revokes an existing vaccination record; restricted to the original issuer or contract owner.
    /// @param recordId Unique identifier of the record to revoke.
    function revokeRecord(bytes32 recordId) external {
        VaccinationRecord storage record = records[recordId];
        if (!record.exists) revert RecordNotFound();
        if (msg.sender != record.issuer && msg.sender != owner) {
            revert NotAuthorizedToRevoke();
        }
        if (record.revoked) revert AlreadyRevoked();

        record.revoked = true;
        emit RecordRevoked(recordId, msg.sender);
    }

    /// @notice Retrieves a stored vaccination record by ID.
    /// @param recordId Unique identifier of the record.
    /// @return The stored VaccinationRecord struct.
    function getRecord(bytes32 recordId)
        external
        view
        returns (VaccinationRecord memory)
    {
        if (!records[recordId].exists) revert RecordNotFound();
        return records[recordId];
    }

    /// @notice Checks whether a vaccination record exists and has not been revoked.
    /// @param recordId Unique identifier of the record.
    /// @return True if the record exists and is active, false otherwise.
    function isValid(bytes32 recordId) external view returns (bool) {
        VaccinationRecord storage record = records[recordId];
        return record.exists && !record.revoked;
    }
}
