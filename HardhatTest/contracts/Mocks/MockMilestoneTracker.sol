//SPDX License Identifier: MIT
pragma solidity ^0.8.9;
import "../MilestoneTracker/MileStoneTracker.sol";


contract MockMilestoneTracker is MilestoneTracker {
    using SafeMath for uint256;

    constructor()  {
    }

    function createMockMilestone(
            bytes32 _description,
            address[] calldata _contractors,
            address _verifier,
            uint _deadline,
            uint _amount,
            bytes32 _documentHash,
            //bytes calldata _SignedDocumentHash,
            uint256 _penalty,
            MilestoneType _type 
    ) public {
       createMilestone(
            _contractors,
            _verifier,
            _deadline,
            _amount,
            _documentHash,
            //_SignedDocumentHash,
            _penalty,
            _type
        );
    }

    //call the internal functions of the MilestoneTracker contract
    function mockPayVerifiers() public {
        _payVerifiers();
    }

    function MockPayContractors(
        uint256 _milestoneId,
        uint256 _amountToPay
    ) public{
        _payContractors(_milestoneId, _amountToPay);
    }


    function MockupdateReputation(address _user, uint _amount) public {
        updateReputation(_user, _amount);
    }

    /* Need to comment out for now to deploy under 24kb contract
    function MockupdateVerifierReputationThreshold(
        uint _newThreshold
    ) public isOwner {
        milestoneTracker.updateVerifierReputationThreshold(_newThreshold);
    }
    

    //check
    function MockincreaseContractorReputation(
        address _contractor,
        uint256 _amount
    ) public isAuthorized isValidContractor(_contractor) {
        milestoneTracker.increaseContractorReputation(_contractor, _amount);
    }

    //check
    function MockdecreaseContractorReputation(
        address _contractor,
        uint256 _amount
    ) public isAuthorized isValidContractor(_contractor) {
        milestoneTracker.decreaseContractorReputation(_contractor, _amount);
    }
    */

    //check
    function MockincreaseVerifierReputation(
        address _verifier,
        uint256 _amount
    ) public isAuthorized isValidVerifier(_verifier) {
        increaseVerifierReputation(_verifier, _amount);
    }

    function MockdecreaseVerifierReputation(
        address _verifier,
        uint256 _amount
    ) public isAuthorized isValidVerifier(_verifier) {
        decreaseVerifierReputation(_verifier, _amount);
    }
}