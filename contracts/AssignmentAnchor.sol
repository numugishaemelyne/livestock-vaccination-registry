// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AssignmentAnchor {
    address public owner;
    string public cid;
    bytes32 public sha256Hash;
    bytes32 public keccak256Hash;

    event AnchorSet(
        string cid,
        bytes32 sha256Hash,
        bytes32 keccak256Hash,
        address indexed anchorOwner
    );

    error NotOwner();
    error EmptyCID();

    constructor(string memory cid_, bytes32 sha256Hash_, bytes32 keccak256Hash_) {
        owner = msg.sender;
        if (bytes(cid_).length == 0) revert EmptyCID();

        cid = cid_;
        sha256Hash = sha256Hash_;
        keccak256Hash = keccak256Hash_;
        emit AnchorSet(cid_, sha256Hash_, keccak256Hash_, msg.sender);
    }

    function setAnchor(
        string calldata cid_,
        bytes32 sha256Hash_,
        bytes32 keccak256Hash_
    ) external {
        if (msg.sender != owner) revert NotOwner();
        if (bytes(cid_).length == 0) revert EmptyCID();

        cid = cid_;
        sha256Hash = sha256Hash_;
        keccak256Hash = keccak256Hash_;
        emit AnchorSet(cid_, sha256Hash_, keccak256Hash_, msg.sender);
    }

    function getAnchor()
        external
        view
        returns (string memory, bytes32, bytes32)
    {
        return (cid, sha256Hash, keccak256Hash);
    }
}
