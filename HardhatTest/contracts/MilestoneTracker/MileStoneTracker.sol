//SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;
//this is no longer needed in 0.8.0
//import "./SafeMath.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";
//import "./DateSync.sol";
//import "./ProjectOrganization.sol";
//import "./ProjectDAO.sol";
import "../AssetNFT/AssetNFT.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "../PaymentMilestone/PaymentMilestone.sol";

contract MilestoneTracker is Ownable, ReentrancyGuard {
    PaymentMilestone public paymentMilestone;

    constructor() payable {
        _owner = msg.sender;
    }

    using SafeMath for uint256;
    AssetNFT public assetNFT;

    struct Token {
        uint256 tokenId;
        address owner;
    }

    //gas optimize this struct for later
    struct Milestone {
        //bytes32 MilestoneHash;
        address client;
        uint id;
        bytes32 MilestoneHash;
        address[] contractors;
        address verifier;
        uint deadline;
        uint amount;
        uint256 projectValue; // Amount of project value accumulated at this milestone
        bytes32 documentHash;
        //bytes SignedDocumentHash; //Refactor later when signatures are implemented
        bool completed;
        bool paid;
        uint256 penalty; // Optional penalty for late completion
        PaymentMilestone.paymentMilestone[] paymentMilestones;
        //bool completedByContractor; // Flag to track whether the milestone was completed by a contractor
        //uint256 paymentPercentage;+
        //This is made redundant for now
        //Token token;
        MilestoneType milestoneType;
        //bytes32[] predecessorHashes; // The hashes of the milestone's immediate predecessor milestones
    }

    function getNumMilestones() public view returns (uint) {
        return numMilestones;
    }

    function getNumContractors(uint _milestoneId) public view returns (uint) {
        return milestones[_milestoneId].contractors.length;
    }

    function getContractors(uint _milestoneId) public view returns (address[] memory) {
        return milestones[_milestoneId].contractors;
    }

    function getNumPaymentMilestone(
        uint _milestoneId
    ) public view returns (uint) {
        return milestones[_milestoneId].paymentMilestones.length;
    }
    /*
    function getPaymentMilestones(uint _milestoneId) public view returns (PaymentMilestone.paymentMilestone[] memory) {
    return milestones[_milestoneId].paymentMilestones;
    }
    */

    function getPaymentMilestonePercentage(
        uint _milestoneId,
        uint _paymentMilestoneId
    ) public view returns (uint) {
        return
            milestones[_milestoneId]
                .paymentMilestones[_paymentMilestoneId]
                .percentage;
    }

    struct Reputation {
        uint256 score;
        uint256 numRatings;
    }

    enum MilestoneType {
        REGULAR,
        PAYMENT
    }
    /*
    enum OrderStatus {
        Open,
        Closed
    }
    */

    uint256 private minVerifierReputation = 1;
    uint public numMilestones;

    mapping(bytes32 => Milestone) public Milestones;
    mapping(uint => Milestone) public milestones;
    mapping(address => Reputation) public contractorReputations;
    mapping(address => Reputation) public verifierReputations;
    mapping(address => bool) public authorizedAddresses;

    address public _owner;
    event MilestoneCreated(uint milestoneId);
    event MilestoneCompleted(uint milestoneId, bytes32 documentHash);
    event MilestonePaid(uint milestoneId);
    event ContractorPaid(uint milestoneId, address contractor, uint amount);
    event ContractorRated(address contractor, uint256 score);
    event VerifierRated(address verifier, uint256 score);
    event DisputeResolved(uint milestoneId);
    event VerifierPaid(uint milestoneId, address verifier, uint amount);

    modifier isAuthorized() {
        require(
            address(msg.sender) == _owner || authorizedAddresses[msg.sender],
            "Not authorized to perform this action."
        );
        _;
    }

    modifier isOwner() {
        require(msg.sender == _owner, "Not the admin");
        _;
    }

    modifier isValidContractor(address _contractor) {
        require(_contractor != address(0), "Invalid contractor address.");
        require(
            contractorReputations[_contractor].score > 0,
            "Contractor has no reputation."
        );
        _;
    }

    modifier isValidVerifier(address _verifier) {
        require(_verifier != address(0), "Invalid verifier address.");
        require(
            verifierReputations[_verifier].score > 0,
            "Verifier has no reputation."
        );
        _;
    }

    function addAuthorizedAddress(address _address) public isOwner() {
        authorizedAddresses[_address] = true;
    }

    function removeAuthorizedAddress(address _address) public isOwner() {
        authorizedAddresses[_address] = false;
    }

    function updateMinVerifierReputation(uint _newThreshold) public isOwner(){
        //require(msg.sender == owner || authorizedAddresses[msg.sender], "Not authorized to update minVerifierReputation");
        require(_newThreshold > 0, "New threshold must be greater than zero");
        minVerifierReputation = _newThreshold;
    }



    function createMilestone(
        address[] calldata _contractors,
        address _verifier,
        uint _deadline,
        uint _amount,
        bytes32 _documentHash,
        //bytes memory _signedDocumentHash,
        uint256 _penalty,
        MilestoneType _type
    ) public payable returns (uint) {
        require(
            _contractors.length >= 1 && _contractors.length < 10,
            "At least one contractor and less than 10 required"
        );
        require(msg.value >= _amount, "Insufficient funds");
        require(_verifier != address(0x0), "Invalid verifier address");
        require(_deadline > block.timestamp, "Deadline must be in the future");
        //require(_documentHash != 0x0, "Invalid document hash");

        uint milestoneId = numMilestones++;
        Milestone storage milestone = milestones[milestoneId];
        milestone.client = msg.sender;
        milestone.id = milestoneId;
        milestone.contractors = _contractors;
        milestone.verifier = _verifier;
        milestone.deadline = _deadline;
        milestone.amount = _amount;
        milestone.documentHash = _documentHash;
        //milestone.SignedDocumentHash = _signedDocumentHash;
        milestone.completed = false;
        milestone.projectValue = _amount;
        milestone.paid = false;
        milestone.penalty = _penalty;
        //milestone.SignedDocumentHash = _signedDocumentHash; // Refactor later when signatures are implemented
        //milestone.completedByContractor = false;
        //milestone.paymentMilestones = new PaymentMilestone[](0);
        //milestone.paymentPercentage = 100;
        milestone.milestoneType = _type;
        bytes32 _MilestoneHash = keccak256(
            abi.encodePacked(
                msg.sender,
                milestoneId,
                _contractors,
                _verifier,
                _deadline,
                _amount,
                _documentHash,
              //_signedDocumentHash,
                _penalty,
                _type
            )
        );
        milestone.MilestoneHash = _MilestoneHash;
        Milestones[_MilestoneHash] = milestone;

        //makes one payment milestone for now add functionality to make multiple later
        milestone.paymentMilestones.push(
            PaymentMilestone.paymentMilestone({
                amount: milestone.amount,
                percentage: 100,
                paid: false,
                status: PaymentMilestone.OrderStatus.Open,
                token: Token({tokenId: 0, owner: address(0)}),
                milestoneType: _type
            })
        );
        emit MilestoneCreated(milestoneId);
        return milestoneId;
    }


    
    function getMilestoneValue(
        uint _milestoneId
    ) public view returns (uint256) {
        require(_milestoneId < numMilestones, "Invalid milestone ID");
        return milestones[_milestoneId].projectValue;
    }
    
    function getMilestone(uint _milestoneId) public view
        returns (
            uint id,
            bytes32 MilestoneHash,
            uint amount,
            MilestoneType milestoneType
            //address[] memory contractors
        )
    {
        require(_milestoneId < numMilestones, "Invalid milestone ID");
        Milestone storage milestone = milestones[_milestoneId];
        return (
            milestone.id,
            milestone.MilestoneHash,
            milestone.amount,                                                                                           
            milestone.milestoneType
        );
    }
    
    function setMilestoneValue(
        uint _milestoneId,
        uint256 _projectValue
    ) public isAuthorized {
        require(_milestoneId < numMilestones, "Invalid milestone ID");
        require(_projectValue >= 0, "Project value cannot be negative");
        milestones[_milestoneId].projectValue = _projectValue;
    }
                                                                                                                                                     

    // Used to require Project Organization Interface, subbed
    function completeMilestone(
        uint _milestoneId,
        bytes calldata _verifierSignature,
        bytes calldata _contractorSignature
    ) public {
        require(_milestoneId < numMilestones, "Invalid milestone ID");
        Milestone storage milestone = milestones[_milestoneId];
        require(milestone.client == msg.sender || milestone.verifier == msg.sender,"Only client or verifier can complete milestone");
        require(milestone.deadline >= block.timestamp,"Milestone is past deadline");
        require(!milestone.completed, "Milestone is already completed");
        uint256 amountToPay = milestone.amount;
        if (block.timestamp > milestone.deadline) {
            amountToPay = amountToPay.sub(milestone.penalty);
            updateReputation(milestone.verifier, 1);
        }
        if (milestone.projectValue > 0) {
            uint256 totalPayment = 0;
            uint256 remainingPayment = amountToPay;
            for (uint i = 0; i < milestone.contractors.length; i++) {
                address contractor = milestone.contractors[i];
                uint256 contractorPayment = 0;
                for (uint j = 0; j < getNumPaymentMilestone(_milestoneId);j++) {
                    uint256 paymentPercentage = getPaymentMilestonePercentage(_milestoneId,j);
                    if (j == milestone.projectValue - 1) {
                        contractorPayment = remainingPayment
                            .mul(paymentPercentage)
                            .div(100);
                        remainingPayment = remainingPayment.sub(
                            contractorPayment
                        );
                        break;
                    }
                }
                totalPayment = totalPayment.add(contractorPayment);
                payable(contractor).transfer(contractorPayment);
                emit ContractorPaid(
                    _milestoneId,
                    contractor,
                    contractorPayment
                );
            }
            uint256 verifierPayment = amountToPay.sub(totalPayment);
            if (verifierPayment > 0) {
                payable(milestone.verifier).transfer(verifierPayment);
                emit ContractorPaid(
                    _milestoneId,
                    milestone.verifier,
                    verifierPayment
                );
            }
        } else {
            _payContractors(_milestoneId, amountToPay);
            _payVerifiers();
        }

        milestone.completed = true;
        emit MilestoneCompleted(_milestoneId, milestone.documentHash);
        for (uint i = 0; i < milestones[_milestoneId].contractors.length; i++) {
            updateReputation(milestone.contractors[i], 1);
        }
        //updateReputation(milestone.contractors, 1); // Increase contractors' reputation score for completing a milestone
        updateReputation(milestone.client, 1); // Increase client reputation score for completing a milestone
        updateReputation(milestone.verifier, 1); // Increase verifier reputation score for completing a milestone
        milestones[_milestoneId].completed = true;
        _payVerifiers();
    }

    function _payContractors(
        uint256 _milestoneId,
        uint256 _amountToPay
    ) internal {
        Milestone storage milestone = milestones[_milestoneId];
        uint256 contractorPayment = _amountToPay.div(milestone.contractors.length);
        for (uint i = 0; i < milestone.contractors.length; i++) {
            address contractor = milestone.contractors[i];
            payable(contractor).transfer(contractorPayment);
            emit ContractorPaid(_milestoneId, contractor, contractorPayment);
        }
    }

    function _payVerifiers() internal {
        for (uint i = 0; i < numMilestones; i++) {
            Milestone storage milestone = milestones[i];
            require(milestone.completed, "Milestone not completed");
            require(!milestone.paid, "Milestone already paid");
            require(verifierReputations[milestone.verifier].score >=minVerifierReputation,"Verifier reputation too low");
            if (milestone.projectValue > 0 && milestone.amount > 0) {
                for (uint j = 0; j < milestone.paymentMilestones.length; j++) {
                    PaymentMilestone.paymentMilestone storage _paymentMilestone = milestone
                        .paymentMilestones[j];
                    if (!_paymentMilestone.paid) {
                        uint256 verifierPayment = _paymentMilestone.amount.div(
                            10
                        ); // 10% goes to verifier
                        payable(milestone.verifier).transfer(verifierPayment);
                        _paymentMilestone.paid = true;
                        emit VerifierPaid(
                            i,
                            milestone.verifier,
                            verifierPayment
                        );
                    }
                }
                milestone.paid = true;
                emit MilestonePaid(i);
            }
        }
    }


    function updatePaymentMilestone(uint _milestoneId, uint _paymentMilestoneIndex, uint256 _amountPaid) public isAuthorized() {
        require(_milestoneId < numMilestones, "Invalid milestone ID");
        Milestone storage milestone = milestones[_milestoneId];
        require(!milestone.completed, "Milestone is already completed");
        bool isContractor = false;
        /*
        for (uint i = 0; i < milestone.contractors.length; i++) {
            if (milestone.contractors[i] == msg.sender) {
            isContractor = true;
            break;
           }
        }
        */
        require(milestone.client == msg.sender || isContractor, "Only client or contractor can update payment milestone");
        //PaymentMilestone.paymentMilestone[] storage paymentMilestones = milestone.paymentMilestones;
        PaymentMilestone.paymentMilestone storage _paymentMilestone = milestone.paymentMilestones[_paymentMilestoneIndex];
        paymentMilestone._updatePaymentMilestone(_paymentMilestone, _milestoneId, _amountPaid);
        for (uint i = 0; i < milestone.paymentMilestones.length; i++) {
                    bytes32[] memory params = new bytes32[](2);
                    params[0] = milestone.documentHash;
                    params[1] = milestone.MilestoneHash;
                    bytes memory documentHashBytes = abi.encodePacked(milestone.documentHash);
                    string memory documentHashString = string(documentHashBytes);
                    uint256 tokenId = assetNFT.mintAsset("Payment", params, documentHashString);
                    _paymentMilestone.token = Token({tokenId: tokenId, owner: milestone.contractors[i]});
            }
    }
    


    
    function _areaAllMilestonesPaid(Milestone storage _milestone) internal view returns (bool) {
        for (uint i = 0; i < _milestone.paymentMilestones.length; i++) {
            if (!_milestone.paymentMilestones[i].paid) {
                return false;
            }
        }
        return true;
    }


    //get the number of all payment milestones that an address has 
    function getNumPaymentMilestones(address _address) public view returns (uint256) {
        uint256 numPaymentMilestones = 0;
        for (uint i = 0; i < numMilestones; i++) {
            Milestone memory milestone = milestones[i];
            for (uint j = 0; j < milestone.paymentMilestones.length; j++) {
                if (milestone.paymentMilestones[j].token.owner == _address) {
                    numPaymentMilestones++;
                }
            }
        }
        return numPaymentMilestones;
    }




    function getNFTTokenIds(
        uint _milestoneId,
        uint256 _paymentMilestoneIndex
    ) public view returns (uint256[] memory) {
        Milestone storage milestone = milestones[_milestoneId];
        PaymentMilestone.paymentMilestone storage milestonePayment = milestone.paymentMilestones[
            _paymentMilestoneIndex
        ];
        require(milestonePayment.paid, "Payment has not been made yet");

        uint256[] memory tokenIds = new uint[](milestone.contractors.length);

        for (uint i = 0; i < milestone.contractors.length; i++) {
            tokenIds[i] = milestone
                .paymentMilestones[_paymentMilestoneIndex]
                .token
                .tokenId;
        }
        return tokenIds;
    }



    function updateReputation(address _user, uint _amount) internal {
        Reputation storage reputation;
        if (milestones[numMilestones - 1].verifier == _user) {
            reputation = verifierReputations[_user];
        } else {
            reputation = contractorReputations[_user];
        }
        reputation.score += _amount;
        reputation.numRatings++;
        uint256 rating = reputation.score / reputation.numRatings;
        if (milestones[numMilestones - 1].verifier == _user) {
            emit VerifierRated(_user, rating);
        } else {
            emit ContractorRated(_user, rating);
        }
    }

    //check
    function increaseContractorReputation(
        address _contractor,
        uint256 _amount
    ) public isAuthorized isValidContractor(_contractor) {
        Reputation storage reputation = contractorReputations[_contractor];
        reputation.score += _amount;
        reputation.numRatings++;
        emit ContractorRated(
            _contractor,
            reputation.score / reputation.numRatings
        );
    }

    //check
    function decreaseContractorReputation(
        address _contractor,
        uint256 _amount
    ) public isAuthorized isValidContractor(_contractor) {
        Reputation storage reputation = contractorReputations[_contractor];
        require(reputation.score >= _amount, "Score cannot be below zero");
        reputation.score -= _amount;
        reputation.numRatings++;
        emit ContractorRated(
            _contractor,
            reputation.score / reputation.numRatings
        );
    }


    function increaseVerifierReputation(
        address _verifier,
        uint256 _amount
    ) public isAuthorized isValidVerifier(_verifier) {
        Reputation storage reputation = verifierReputations[_verifier];
        reputation.score += _amount;
        reputation.numRatings++;
        emit VerifierRated(_verifier, reputation.score / reputation.numRatings);
    }

    function decreaseVerifierReputation(
        address _verifier,
        uint256 _amount
    ) public isAuthorized isValidVerifier(_verifier) {
        Reputation storage reputation = verifierReputations[_verifier];
        require(reputation.score >= _amount, "Score cannot be below zero");
        reputation.score -= _amount;
        if (reputation.numRatings > 0) {
            reputation.numRatings--;
        }
        emit VerifierRated(_verifier, reputation.score / reputation.numRatings);
    }
}
