pragma solidity ^0.8.0;

import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/utils/math/SafeMathUpgradeable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract VCDAO is Initializable, OwnableUpgradeable, PausableUpgradeable {
    using SafeMathUpgradeable for uint;

    enum Status {Unverified, Verified, Member}
    
    struct Company {
        string name;
        string registeredOffice;
        Status status;
        uint verificationDate;
        uint revocationDate;
        uint reliabilityScore;
        address memberAddress;
        string email;
        string website;
        uint verificationCode;
        string[] credentials;
        uint voteCount;
    }

    struct Vote {
        address from;
        address to;
        uint score; // the score given to the "to" company
    }

    struct Dispute {
        string reason;
        uint yesVotes;
        uint noVotes;
        bool outcome;
        bool resolved;
    }

    address public owner;
    // mapping(address => Company) public companies;
    mapping(address => bool) public companies;
    mapping(address => bool) public members;
    mapping(address => mapping(address => Vote)) public votes;
    mapping(address => Dispute) public disputes;

    address public anchorOfTrust;
    uint public verificationTimeLimit;
    uint public quorumPercentage;
    uint public minimumAuditInterval;
    uint public totalCompanies;
    uint public totalMembers;

    // Array that stores all company addresses
    address[] public allAddresses;
    uint public totalVotes;
    
    event CompanyAdded(address company);
    event CompanyRevoked(address company);
    event DisputeCreated(address disputer, address disputedCompany);
    event DisputeResolvedWithCompany(address disputer, address disputedCompany, bool vote);
    event DisputeResolvedWithAddress(address disputer, bool vote);


    event CompanyVerified(address indexed companyAddress, string name);
    event CompanyAdded(address indexed companyAddress, string name);
    // event CompanyRevoked(address indexed companyAddress);
    event MemberAdded(address indexed memberAddress);
    event MemberRevoked(address indexed memberAddress);
    event VoteCasted(address indexed voter, address indexed memberAddress);
    event FeedbackProvided(address indexed reportingCompany, address indexed reportedCompany, string feedback);
    event DisputeRaised(address indexed reportingCompany, address indexed reportedCompany, string complaint);
    event DisputeResolved(address indexed reportingCompany, address indexed reportedCompany, bool resolved);
    event EmailVerificationSent(address indexed companyAddress, string email);
    event EmailVerified(address indexed companyAddress);
    event WebsiteVerificationSent(address indexed companyAddress, string website);
    event WebsiteVerified(address indexed companyAddress);
    event DisputeCreated(address indexed companyAddress, string reason);
    event DisputeVoteCasted(address indexed voter, address indexed companyAddress, bool vote);
    event DisputeResolved(address indexed companyAddress, bool outcome);


    // Modifier to check if a company is a member
    modifier isMember(address _memberAddress) {
        require(companies[_memberAddress].status == Status.Member, "Company is not a member");
        _;
    }

    modifier onlyAnchorOfTrust() {
        require(msg.sender == anchorOfTrust, "Only the anchor of trust can perform this action");
        _;
    }

    modifier isVerified(address _companyAddress) {
        require(companies[_companyAddress].status >= Status.Verified, "Company is not verified");
        _;
    }

    modifier isValidCredentialIndex(address _companyAddress, uint _credentialIndex) {
        require(_credentialIndex < companies[_companyAddress].credentials.length, "Invalid credential index");
        _;
    }

    function createDispute(address _companyAddress, string memory _reason) public isMember(msg.sender) {
        require(companies[_companyAddress].status == Status.Member, "Company is not a member");

        disputes[_companyAddress] = Dispute(_reason, 0, 0, false, false);

        emit DisputeCreated(_companyAddress, _reason);
    }

    function voteOnDispute(address _companyAddress, bool _vote) public isMember(msg.sender) {
        require(!hasVotedOnDispute(msg.sender, _companyAddress), "Already voted on this dispute");

        if (_vote) {
            disputes[_companyAddress].yesVotes = disputes[_companyAddress].yesVotes.add(1);
        } else {
            disputes[_companyAddress].noVotes = disputes[_companyAddress].noVotes.add(1);
        }

        checkDisputeOutcome(_companyAddress);

        emit DisputeVoteCasted(msg.sender, _companyAddress, _vote);
    }

    function hasVotedOnDispute(address _voter, address _companyAddress) public view returns (bool) {
        // If a dispute doesn't exist or is already resolved, consider the voter as having voted
        if (disputes[_companyAddress].resolved) {
            return true;
        }

        // Otherwise, check if the voter's vote count is reflected in the dispute's vote counts
        return disputes[_companyAddress].yesVotes + disputes[_companyAddress].noVotes > 0;
    }

    function checkDisputeOutcome(address _companyAddress) private {
        if (disputes[_companyAddress].yesVotes.add(disputes[_companyAddress].noVotes) >= totalMembers.div(2)) {
            // If more than half of the members have voted, the dispute is resolved
            disputes[_companyAddress].resolved = true;

            if (disputes[_companyAddress].yesVotes > disputes[_companyAddress].noVotes) {
                // If the majority of votes are "yes", the dispute's outcome is true
                disputes[_companyAddress].outcome = true;
                revokeMembership(_companyAddress);
            } else {
                // Otherwise, the dispute's outcome is false
                disputes[_companyAddress].outcome = false;
            }

            emit DisputeResolved(_companyAddress, disputes[_companyAddress].outcome);
        }
    }

    function revokeMembership(address _companyAddress) private {
        require(companies[_companyAddress].status == Status.Member, "Company is not a member");

        companies[_companyAddress].status = Status.Verified;
        companies[_companyAddress].revocationDate = block.timestamp;

        totalMembers = totalMembers.sub(1);

        emit MemberRevoked(_companyAddress);
    }

    function voteOnCompany(address _companyAddress, uint _score) public isMember(msg.sender) {
        require(companies[_companyAddress].status >= Status.Verified, "Company is not verified");
        require(_score <= 10, "Score must be less than or equal to 10"); // assuming we are using a 10-point scale
        require(!hasVoted(msg.sender, _companyAddress), "Already voted for this member");

        votes[msg.sender][_companyAddress] = Vote(msg.sender, _companyAddress, _score);
        totalVotes = totalVotes.add(1);

        updateCompanyReliabilityScore(_companyAddress);

        emit VoteCasted(msg.sender, _companyAddress);
    }

    function hasVoted(address _voter, address _companyAddress) public view returns (bool) {
        // If the vote score is not 0, then a vote has been cast
        return votes[_voter][_companyAddress].score != 0;
    }


    function updateCompanyReliabilityScore(address _companyAddress) public onlyAnchorOfTrust {
        require(companies[_companyAddress].status >= Status.Verified, "Company is not verified");

        // Update the reliability score of the company
        // The logic to calculate the new score depends on your requirements
        // As an example, we are incrementing the score by 1
        companies[_companyAddress].reliabilityScore = companies[_companyAddress].reliabilityScore.add(1);
    }

    function addMember(address _memberAddress) public onlyAnchorOfTrust {
        require(companies[_memberAddress].status != Status.Member, "Company is already a member");
        require(hasQuorum(_memberAddress), "The quorum for adding a new member has not been met");

        companies[_memberAddress].status = Status.Member;

        totalMembers = totalMembers.add(1);

        emit MemberAdded(_memberAddress);
    }

    function hasQuorum(address _memberAddress) public view returns (bool) {
        uint voteCount = companies[_memberAddress].voteCount;
        uint memberPercentage = voteCount.mul(100).div(totalMembers);

        return memberPercentage >= quorumPercentage;
    }

    function addCompany(address _companyAddress, string memory _name, string memory _registeredOffice, string memory _email, string memory _website) public onlyAnchorOfTrust {
        require(companies[_companyAddress].status == Status.Unverified, "The company is already registered");
        
        Company storage company = companies[_companyAddress];
        company.name = _name;
        company.registeredOffice = _registeredOffice;
        company.email = _email;
        company.website = _website;
        company.status = Status.Unverified;
        company.verificationDate = 0;
        company.revocationDate = 0;
        company.reliabilityScore = 0;
        company.memberAddress = _companyAddress;

        allAddresses.push(_companyAddress);

        totalCompanies = totalCompanies.add(1);

        emit CompanyAdded(_companyAddress, _name);
    }

    function revokeCompany(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        companies[_companyAddress].status = Status.Unverified;
        companies[_companyAddress].revocationDate = block.timestamp;

        for (uint i = 0; i < allAddresses.length; i++) {
            if (allAddresses[i] == _companyAddress) {
                allAddresses[i] = allAddresses[allAddresses.length - 1];
                allAddresses.pop();
                break;
            }
        }

        totalCompanies = totalCompanies.sub(1);

        emit CompanyRevoked(_companyAddress);
    }
}
