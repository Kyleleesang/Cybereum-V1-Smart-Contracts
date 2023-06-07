pragma solidity ^0.7.0;

import "https://github.com/Entra-DID/Entra-DID-Registry/EntraDIDRegistry.sol";
import "https://github.com/OpenMined/Parity-Bridge/ParityBridge.sol";

contract PPC2000 {
    // Declare a variable to represent the Entra DID Registry contract
    EntraDIDRegistry public registry;
    // Declare a variable to represent the Parity Bridge contract
    ParityBridge public bridge;

    // Declare variables to represent the state of the contract
    address public owner;
    address public architect;
    address public contractor1;
    address public contractor2;
    bool public foundation_completed;
    bool public superstructure_completed;
    bool public project_completed;
    uint public deadline;

    // Declare variables to represent the signing status of the contract for each party
    bool public ownerSigned;
    bool public architectSigned;
    bool public contractor1Signed;
    bool public contractor2Signed;

    constructor(EntraDIDRegistry _registry, ParityBridge _bridge, address _owner, address _architect, address _contractor1, address _contractor2) public {
        // Initialize the contract with the addresses of the Entra DID Registry and Parity Bridge contracts, and the addresses of the owner, architect, Contractor1, and Contractor2
        registry = _registry;
        bridge = _bridge;
        owner = _owner;
        architect = _architect;
        contractor1 = _contractor1;
        contractor2 = _contractor2;
        // Verify that the caller has the necessary Entra VCs to sign the contract
        require(registry.verifyCredential(msg.sender, "Owner"), "Only the Owner can sign this contract.");
        require(registry.verifyCredential(architect, "Architect"), "The Architect must have a valid Entra VC.");
        require(registry.verifyCredential(contractor1, "Contractor1"), "Contractor1 must have a valid Entra VC.");
        require(registry.verifyCredential(contractor2, "Contractor2"), "Contractor2 must have a valid Entra VC.");
        // Set the signing status of the contract for each party
        ownerSigned = true;
        architectSigned = true;
        contractor1Signed = true;
        contractor2Signed = true;
    }

    // Function to verify the signing status of the contract for a specific party
    function verifySigningStatus(address _party) public view returns (bool) {
        if (_party == owner) {
            return ownerSigned;
        } else if (_party == architect) {
            return architectSigned;
        } else if (_party == contractor1) {
            return contractor1Signed;
        } else if (_party == contractor2) {
            return contractor2Signed;
        } else {
            return false;
        }
    }

    // Function to check if all parties have signed the contract
    function contractSignedByAll() public view returns (bool) {
        return ownerSigned && architectSigned && contractor1Signed && contractor2Signed;
    }

    // Function to update the deadline for the project
    function updateDeadline(uint _deadline) public {
        // Verify that the caller has the necessary Entra VCs to update the deadline
        require(registry.verifyCredential(msg.sender, "Owner"), "Only the Owner can update the deadline.");
        deadline = _deadline;
    }
}
