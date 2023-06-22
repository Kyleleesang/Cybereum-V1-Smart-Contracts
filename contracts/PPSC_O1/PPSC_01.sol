pragma solidity ^0.7.0;

import "https://github.com/Entra-DID/Entra-DID-Registry/EntraDIDRegistry.sol";
import "https://github.com/OpenMined/Parity-Bridge/ParityBridge.sol";

contract PPC2000 {
    EntraDIDRegistry public registry;
    ParityBridge public bridge;

    // Declare payment variables
    uint public paymentAmount;
    uint public paymentReleased;

    // Declare timeline variables
    uint public phase;
    uint public totalPhases;

    address public owner;
    address public architect;
    address public contractor1;
    address public contractor2;

    // Create an enum for project states
    enum State { NotStarted, InProgress, Completed }
    State public state;

    // Define a struct for project phases
    struct Phase {
        State state;
        uint deadline;
        uint amountDue;
    }

    Phase[] public phases;

    mapping(address => bool) public signatures;

    constructor(EntraDIDRegistry _registry, ParityBridge _bridge, address _owner, address _architect, address _contractor1, address _contractor2, uint _totalPhases) public {
        registry = _registry;
        bridge = _bridge;
        owner = _owner;
        architect = _architect;
        contractor1 = _contractor1;
        contractor2 = _contractor2;
        totalPhases = _totalPhases;

        // Initialize project phases
        for(uint i = 0; i < _totalPhases; i++) {
            phases.push(Phase(State.NotStarted, 0, 0));
        }
    }

    function signContract() public {
        require(registry.verifyCredential(msg.sender, "Owner") || registry.verifyCredential(msg.sender, "Architect") || registry.verifyCredential(msg.sender, "Contractor1") || registry.verifyCredential(msg.sender, "Contractor2"), "The entity must have a valid Entra VC.");
        signatures[msg.sender] = true;
    }

    function contractSignedByAll() public view returns (bool) {
        return signatures[owner] && signatures[architect] && signatures[contractor1] && signatures[contractor2];
    }

    function updateDeadline(uint _phaseIndex, uint _deadline) public {
        require(msg.sender == owner, "Only the Owner can update the deadline.");
        phases[_phaseIndex].deadline = _deadline;
    }

    function startPhase(uint _phaseIndex) public {
        require(msg.sender == architect, "Only the Architect can start a phase.");
        phases[_phaseIndex].state = State.InProgress;
    }

    function completePhase(uint _phaseIndex) public {
        require(msg.sender == architect, "Only the Architect can complete a phase.");
        phases[_phaseIndex].state = State.Completed;
    }

    function releasePayment(uint _phaseIndex, uint _amount) public {
        require(msg.sender ==     owner, "Only the Owner can release payments.");
        require(phases[_phaseIndex].state == State.Completed, "The phase must be completed before payments can be released.");
        require(_amount <= phases[_phaseIndex].amountDue, "Cannot release more funds than the due amount.");
        paymentReleased += _amount;
        phases[_phaseIndex].amountDue -= _amount;
    }

    function setAmountDue(uint _phaseIndex, uint _amount) public {
        require(msg.sender == architect, "Only the Architect can set the amount due.");
        phases[_phaseIndex].amountDue = _amount;
    }

    function checkQuality(uint _phaseIndex) public view returns (State) {
        require(msg.sender == architect, "Only the Architect can check the quality.");
        return phases[_phaseIndex].state;
    }

    function getDeadline(uint _phaseIndex) public view returns (uint) {
        return phases[_phaseIndex].deadline;
    }
    
    function getAmountDue(uint _phaseIndex) public view returns (uint) {
        return phases[_phaseIndex].amountDue;
    }
}
