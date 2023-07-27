pragma solidity ^0.8.0;

import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/utils/math/SafeMathUpgradeable.sol";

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
    }
    
    mapping(address => Company) public companies;
    mapping(address => mapping(address => bool)) public votes;

    address public anchorOfTrust;
    uint public verificationTimeLimit;
    uint public quorumPercentage;
    uint public minimumAuditInterval;
    
    uint public totalCompanies;
    uint public totalMembers;
    
    event CompanyVerified(address indexed companyAddress, string name);
    event CompanyRevoked(address indexed companyAddress);
    event MemberAdded(address indexed memberAddress);
    event MemberRemoved(address indexed memberAddress);
    event VoteCasted(address indexed voter, address indexed memberAddress);
    event FeedbackProvided(address indexed reportingCompany, address indexed reportedCompany, string feedback);
    event DisputeRaised(address indexed reportingCompany, address indexed reportedCompany, string complaint);
    event DisputeResolved(address indexed reportingCompany, address indexed reportedCompany, bool resolved);
    event EmailVerificationSent(address indexed companyAddress, string email);
    event EmailVerified(address indexed companyAddress);
    event WebsiteVerificationSent(address indexed companyAddress, string website);
    event WebsiteVerified(address indexed companyAddress);
    
    modifier onlyAnchorOfTrust() {
        require(msg.sender == anchorOfTrust, "Only the anchor of trust can perform this action");
        _;
    }

    modifier isMember(address _memberAddress) {
        require(companies[_memberAddress].status == Status.Member, "Company is not a member");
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
    
    function initialize(address _anchorOfTrust, uint _verificationTimeLimit, uint _quorumPercentage, uint _minimumAuditInterval) public initializer {
        __Ownable_init();
        __Pausable_init();
        
        anchorOfTrust = _anchorOfTrust;
        verificationTimeLimit = _verificationTimeLimit;
        quorumPercentage = _quorumPercentage;
        minimumAuditInterval = _minimumAuditInterval;
    }

    function addCompany(address _companyAddress, string memory _name, string memory _registeredOffice, string memory _email, string memory _website) public onlyAnchorOfTrust {
        Company storage company =         companies[_companyAddress];
        company.name = _name;
        company.registeredOffice = _registeredOffice;
        company.email = _email;
        company.website = _website;
        company.status = Status.Unverified;
        company.verificationDate = 0;
        company.revocationDate = 0;
        company.reliabilityScore =        0;
        company.memberAddress = _companyAddress;
        
        totalCompanies = totalCompanies.add(1);
        
        emit CompanyVerified(_companyAddress, _name);
    }
    
    function revokeCompany(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        companies[_companyAddress].status = Status.Unverified;
        companies[_companyAddress].revocationDate = block.timestamp;
        
        emit CompanyRevoked(_companyAddress);
    }

    function addMember(address _memberAddress) public onlyAnchorOfTrust {
        companies[_memberAddress].status = Status.Member;
        
        totalMembers = totalMembers.add(1);
        
        emit MemberAdded(_memberAddress);
    }
    
    function removeMember(address _memberAddress) public onlyAnchorOfTrust isMember(_memberAddress) {
        companies[_memberAddress].status = Status.Verified;
        
        totalMembers = totalMembers.sub(1);
        
        emit MemberRemoved(_memberAddress);
    }
    
    function vote(address _memberAddress) public isVerified(msg.sender) {
        require(companies[_memberAddress].status >= Status.Member, "Company is not verified");
        require(!votes[msg.sender][_memberAddress], "Already voted for this member");
            
        votes[msg.sender][_memberAddress] = true;
            
        emit VoteCasted(msg.sender, _memberAddress);
    }
    
    function provideFeedback(address _reportedCompany, string memory _feedback) public isMember(msg.sender) isVerified(_reportedCompany) {
        emit FeedbackProvided(msg.sender, _reportedCompany, _feedback);
    }
    
    function raiseDispute(address _reportedCompany, string memory _complaint) public isMember(msg.sender) {
        // Due to enum structure, verified status only
        require(companies[_reportedCompany].status == Status.Verified, "Reported company is not verified");
        emit DisputeRaised(msg.sender, _reportedCompany, _complaint);
    }

    function resolveDispute(address _reportingCompany, address _reportedCompany, bool _resolved) public onlyAnchorOfTrust isMember(_reportingCompany) {
        // Due to enum structure, verified status only
        require(companies[_reportedCompany].status == Status.Verified, "Reported company is not verified");
        emit DisputeResolved(_reportingCompany, _reportedCompany, _resolved);
    }
    
    function sendEmailVerification(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        emit EmailVerificationSent(_companyAddress, companies[_companyAddress].email);
    }
    
    function confirmEmailVerification(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        emit EmailVerified(_companyAddress);
    }
    
    function sendWebsiteVerification(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        emit WebsiteVerificationSent(_companyAddress, companies[_companyAddress].website);
    }
    
    function confirmWebsiteVerification(address _companyAddress) public onlyAnchorOfTrust isVerified(_companyAddress) {
        emit WebsiteVerified(_companyAddress);
    }
    
    function addCredential(address _companyAddress, string memory _credential) public onlyAnchorOfTrust isVerified(_companyAddress) {
        companies[_companyAddress].credentials.push(_credential);
    }
    
    function removeCredential(address _companyAddress, uint _credentialIndex) public onlyAnchorOfTrust isVerified(_companyAddress) isValidCredentialIndex(_companyAddress, _credentialIndex) {
        delete companies[_companyAddress].credentials[_credentialIndex];
    }
    
    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }

    function verifyCompany(address _companyAddress) public onlyAnchorOfTrust {
        companies[_companyAddress].status = Status.Verified;
        companies[_companyAddress].verificationDate = block.timestamp;

        emit CompanyVerified(_companyAddress, companies[_companyAddress].name); // Emit the event
    }

    function verifyMember(address _memberAddress) public view returns(bool) {
        if (companies[_memberAddress].status == Status.Member) {
            return true;
        }
        else {
            return false;
        }
    }

    function getCredential(address _companyAddress, uint _credentialIndex) public view returns (string memory) {
        return companies[_companyAddress].credentials[_credentialIndex];
    }

    function isCompanyVerified(address _companyAddress) public view returns (bool) {
        return companies[_companyAddress].status == Status.Verified;
    }

    function getCompanyStatus(address companyAddress) public view returns (Status) {
        return companies[companyAddress].status;
    }
}
