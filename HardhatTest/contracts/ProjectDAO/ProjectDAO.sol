// SPDX-License-Identifier: MIT

pragma solidity ^0.8.0;
import "@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20BurnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC20/extensions/ERC20CappedUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "../MilestoneTracker/MileStoneTracker.sol";
import "../ProjectMember/ProjectMember.sol";

contract ProjectDAO {

    struct Member {
        address memberAddress;
        uint256 votingPower;
        bool isMember;
    }

    struct Milestone {
        string description;
        uint256 date;
        uint256 membersWhoCanVoteCount;
    }
    


    struct Proposal {
        uint256 id;
        string description;
        uint256 votingDeadline;
        bool executed;
        bool proposalPassed;
        uint256 yesVotes;
        uint256 noVotes;
        //mapping(address => bool) hasVoted;
        //mapping(address => bool) membersWhoCanVote;
        uint256[] previousMilestoneIds;
        uint256 milestoneId;
    }



    struct Task {
        uint256 id;
        string description;
        uint256 deadline;
        bool completed;
        uint256 milestoneId;
        address assignedMember;
        string status;
        uint256[] progressIds; 
    }

    struct Progress {
        uint256 date;
        string description;
        bool completed;
        uint256 percentageCompleted;
    }

    struct RolePermissions {
        mapping(string => bool) permissions;
    }

    struct Role {
        bytes32 name;
        address[] members;
        RolePermissions permissions;
    }
    
    //mapping(uint256 => ProposalDispute) public proposalDisputes;
    //uint256 public currentProposalDisputeId = 1;
    // Add mappings to store the voting data for each proposal
    mapping(uint256 => mapping(address => bool)) public proposalMemberHasVoted;
    mapping(uint256 => mapping(address => bool)) public proposalMembersWhoCanVote;
    //mapping(uint256 => Progress) public progressData;
    uint256 public currentProgressId = 1;
    

    //stores the address of the VCDAO.sol contract for when we populate our project with members using VC from that DAO
    //address vcdaoContractAddress;

    address public owner;
    mapping(address => Member) public members;
    Proposal[] public proposals;
    uint256 public currentProposalId = 1;
    uint256 public votingPeriod = 7 days;
    uint256 public minimumVotingPower = 10;
    Milestone[] public milestones;
    uint256 public currentMilestoneId = 1;
    Task[] public tasks;
    uint256 public currentTaskId = 1;
    Role[] roles;
    mapping(address => uint256) public memberRoles;
    address[] public memberAddresses;
      //whenNotPaused modifier is to ensure that the contract is not paused when a function is called. The pauseContract function allows the owner to pause the contract in case of unexpected errors, breaches or hacks. The resumeContract function allows the owner to resume normal contract operation after the issue has been resolved.
    bool private _paused;


    event TaskCreated(uint256 id, string description, uint256 deadline, uint256 milestoneId, address assignedMember, string status);
    event TaskUpdated(uint256 id, string description, uint256 deadline, address assignedMember, string status);
    event TaskDeleted(uint256 id);
    event MemberAdded(address member, uint256 votingPower);
    event MemberRemoved(address member);
    event RoleCreated(uint256 id, string name);
    event PermissionAdded(uint256 roleId, string permission);
    event PermissionRemoved(uint256 roleId, string permission);
    event RoleAssigned(address member, uint256 roleId);

  constructor() {

      owner = msg.sender;
      members[owner].isMember = true;
      members[owner].votingPower = 100;
      // Create an "Owner" role and add it to the roles array
      createRole("Owner");
  }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can call this function.");
        _;
    }

    modifier onlyMember() {
        require(members[msg.sender].isMember, "Only members can call this function.");
        _;
    }

    //  getter function to access role information
    function getRole(uint256 _roleId) public view returns (bytes32, uint256) {
        require(_roleId < roles.length, "Invalid role ID.");
        Role storage role = roles[_roleId];
        return (role.name, role.members.length);
    }

    modifier onlyRole(string memory _permission) {
        uint256 roleId = memberRoles[msg.sender];
        require(roleId > 0, "You don't have a role.");
        Role storage role = roles[roleId - 1];
        // Access the permissions mapping correctly
        require(role.permissions.permissions[_permission], "You don't have permission to perform this action.");
        _;
    }


    modifier whenNotPaused() {
        require(!_paused, "Contract is paused.");
        _;
    }

    function findMemberInRole(Role storage role, address member) internal view returns (bool) {
        for (uint256 i = 0; i < role.members.length; i++) {
            if (role.members[i] == member) {
                return true;
            }
        }
        return false;
    }


    function pauseContract() public onlyOwner {
        _paused = true;
    }

    function resumeContract() public onlyOwner {
        _paused = false;
    }

    function addMember(address _newMember, uint256 _votingPower) public onlyOwner whenNotPaused {
        require(!members[_newMember].isMember, "Member already exists.");
        members[_newMember].isMember = true;
        members[_newMember].votingPower = _votingPower;
        for (uint256 i = 0; i < milestones.length; i++) {
            proposalMembersWhoCanVote[i][_newMember] = true;
            milestones[i].membersWhoCanVoteCount++;
        }
        memberAddresses.push(_newMember);
        emit MemberAdded(_newMember, _votingPower);
    }

    function removeMember(address _member) public onlyOwner whenNotPaused {
        require(_member != owner, "Cannot remove the owner from the DAO.");
        require(members[_member].isMember, "Member does not exist.");
        delete members[_member];
        // Remove the member from the proposalMembersWhoCanVote mapping for all milestones
        for (uint256 i = 0; i < milestones.length; i++) {
            if (proposalMembersWhoCanVote[i][_member]) {
                proposalMembersWhoCanVote[i][_member] = false;
                milestones[i].membersWhoCanVoteCount--;
            }
        }
        emit MemberRemoved(_member);
    }
    
    // function to add permissions to a role
    function _addPermissionToRole(uint256 _roleId, string memory _permission) internal {
        roles[_roleId].permissions.permissions[_permission] = true;
    }

    function createRole(bytes32 _name) public onlyOwner {
        uint256 newRoleId = roles.length;
        roles.push();
        Role storage newRole = roles[newRoleId];
        newRole.name = _name;
        newRole.members = new address[](0);
        
        // Add permissions to the newly created role using the new function
        _addPermissionToRole(newRoleId, "somePermission");

        emit RoleCreated(newRoleId, string(abi.encodePacked(_name)));
    }

    function assignRoleToMilestone(address _member, uint256 _milestoneId, bytes32 _role) public onlyOwner whenNotPaused {
        require(_milestoneId <= milestones.length, "Invalid milestone ID.");
        require(_role == keccak256(abi.encodePacked("milestone_owner")) || _role == keccak256(abi.encodePacked("builder")) || _role == keccak256(abi.encodePacked("verifier")), "Invalid role.");
        uint256 roleIndex;
        if (_role == keccak256(abi.encodePacked("milestone_owner"))) {
            roleIndex = 0;
        } else if (_role == keccak256(abi.encodePacked("builder"))) {
            roleIndex = 1;
        } else if (_role == keccak256(abi.encodePacked("verifier"))) {
            roleIndex = 2;
        }
        int256 memberIndex = findMemberIndex(roles[roleIndex].members, msg.sender);
        require(members[_member].isMember, "Not a member");
        Proposal storage latestProposal = proposals[proposals.length - 1];
        require(latestProposal.milestoneId == _milestoneId, "Only members assigned to this milestone can be assigned a role for it.");
        proposalMembersWhoCanVote[latestProposal.id][_member] = true;
        emit RoleAssigned(_member, roleIndex + 1);
    }

    function addPermission(uint256 _roleId, string memory _permission) public onlyOwner {
        Role storage role = roles[_roleId - 1];
        role.permissions.permissions[_permission] = true; // update permissions field
        emit PermissionAdded(_roleId, _permission);
    }
    //assign a role to a member
    function assignRole(address _member, uint256 _roleId) public onlyMember() whenNotPaused {
        Role storage role = roles[_roleId - 1];
        require(!findMemberInRole(role, _member), "Only members with the role can assign roles");
        require(members[_member].isMember, "Invalid member address."); // make sure member is valid
        role.members.push(_member);
        memberRoles[_member] = _roleId;
        emit RoleAssigned(_member, _roleId);
    }


    function findMemberIndex(address[] storage memberArray, address member) private view returns (int256) {
        for (uint256 i = 0; i < memberArray.length; i++) {
            if (memberArray[i] == member) {
                return int256(i);
            }
        }
        return -1;
    }
    
    // remove a permission from a role
    function removePermission(uint256 _roleId, string memory _permission)  public onlyMember() whenNotPaused {
        Role storage role = roles[_roleId - 1];
        require(findMemberInRole(role, msg.sender), "Only members with the role can remove a permission");
        role.permissions.permissions[_permission] = false;
        emit PermissionRemoved(_roleId, _permission);
    }

    function createProposal(string memory _description, uint256[] memory _previousMilestoneIds) public onlyMember() {
        //require(members[msg.sender].isMember, "Only members can create proposals.");
        require(members[msg.sender].votingPower >= minimumVotingPower, "Voting power not sufficient.");
        require(_previousMilestoneIds.length > 0, "At least one previous milestone is required.");
        for (uint256 i = 1; i < _previousMilestoneIds.length; i++) {
            require(milestones[_previousMilestoneIds[i]].date > milestones[_previousMilestoneIds[i-1]].date, "Milestones must be in chronological order.");
        }
        bool isMilestoneAssignedToMember = false;
        for (uint256 i = 0; i < milestones.length; i++) {
            if (proposalMembersWhoCanVote[i][msg.sender]) {
                isMilestoneAssignedToMember = true;
                break;
            }
        }
        require(isMilestoneAssignedToMember, "Member must be assigned as milestone owner, builder or verifier to create proposal.");

        uint256 proposalId = currentProposalId;
        //Proposal storage proposal = proposals[proposalId];
        proposals.push(
            Proposal({
                id: proposalId,
                description: _description,
                votingDeadline: block.timestamp + votingPeriod,
                executed: false,
                proposalPassed: false,
                yesVotes: 0,
                noVotes: 0,
                previousMilestoneIds: _previousMilestoneIds,
                milestoneId: currentMilestoneId
                //proposal.membersWhoCanVote[msg.sender]: true;
                //proposal.hasVoted[msg.sender]: false;
            })
        );

        // Update the mapping for the proposal members who can vote
        proposalMembersWhoCanVote[proposalId][msg.sender] = true;
        currentProposalId++;
    }

    function createTask(string memory _description, uint256 _deadline, uint256 _milestoneId, address _assignedMember, string memory _status)  public onlyMember() {
        require(_milestoneId <= milestones.length, "Invalid milestone ID.");
        tasks.push(
            Task({
                id: currentTaskId,
                description: _description,
                deadline: _deadline,
                completed: false,
                milestoneId: _milestoneId,
                assignedMember: _assignedMember,
                status: _status,
                progressIds: new uint256[](0) // Initialize the progress field with an empty array
            })
        );
        currentTaskId++;
    }
    

    function updateTask(uint256 _taskId, string memory _description, uint256 _deadline, address _assignedMember, string memory _status)  public onlyOwner {
        require(_taskId <= tasks.length, "Invalid task ID.");
        //require task isnt completed
        require(tasks[_taskId].completed != true, "Task is alreadt completed");
        Task storage t = tasks[_taskId - 1];
        require(t.milestoneId <= milestones.length, "Invalid milestone ID.");
        t.description = _description;
        t.deadline = _deadline;
        t.assignedMember = _assignedMember;
        t.status = _status;
    }

    function deleteTask(uint256 _taskId) public onlyOwner {
        require(_taskId <= tasks.length, "Invalid task ID.");
        delete tasks[_taskId - 1];
    }
    
    function assignTask(uint256 _taskId, address _member) public onlyOwner {
        require(members[_member].isMember, "Invalid member address.");
        require(_taskId <= tasks.length, "Invalid task ID.");
        Task storage t = tasks[_taskId - 1];
        require(t.milestoneId <= milestones.length, "Invalid milestone ID.");
        t.assignedMember = _member;
    }

    function completeTask(uint256 _taskId) public onlyOwner {
        require(_taskId <= tasks.length, "Invalid task ID.");
        tasks[_taskId - 1].completed = true;
    }

    function vote(uint256 _proposalId, bool _vote) public onlyMember(){
        require(!proposalMemberHasVoted[_proposalId][msg.sender], "Member has already voted."); // Use proposalMemberHasVoted mapping
        require(!proposals[_proposalId].executed, "Proposal has already been executed.");
        require(block.timestamp <= proposals[_proposalId].votingDeadline, "Voting period has ended.");
        proposalMemberHasVoted[_proposalId][msg.sender] = true; // Update proposalMemberHasVoted mapping
        if (_vote) {
            proposals[_proposalId].yesVotes += members[msg.sender].votingPower;
        } else {
            proposals[_proposalId].noVotes += members[msg.sender].votingPower;
        }
    }


    function executeProposal(uint256 _proposalId) public onlyOwner {
        require(block.timestamp > proposals[_proposalId].votingDeadline, "Voting period has not ended.");
        require(!proposals[_proposalId].executed, "Proposal has already been executed.");
        require(proposals[_proposalId].proposalPassed, "Proposal has not passed.");
        uint256 totalVotes = proposals[_proposalId].yesVotes + proposals[_proposalId].noVotes;
        require(totalVotes > 0, "No votes have been cast.");
        uint256 votePercentage = (proposals[_proposalId].yesVotes * 100) / totalVotes;
        if (votePercentage > 50) {
            proposals[_proposalId].proposalPassed = true;
            // execute proposal here
            proposals[_proposalId].executed = true;
        } else {
            proposals[_proposalId].proposalPassed = false;
        }
    }

    function changeVotingPeriod(uint256 _newVotingPeriod) public onlyOwner {
        require(_newVotingPeriod > 0, "New voting period should be greater than zero.");
        votingPeriod = _newVotingPeriod;
    }

    function changeMinimumVotingPower(uint256 _newMinimumVotingPower) public onlyOwner {
        require(_newMinimumVotingPower > 0, "New minimum voting power should be greater than zero.");
        minimumVotingPower = _newMinimumVotingPower;
    }

    function getProposalCount() public  view returns (uint256)  {
        return proposals.length;
    }
    /*
    function getProposal(uint256 _proposalId) public view returns (Proposal memory){
        require(_proposalId < currentProposalId, "Invalid proposal ID.");
        return proposals[_proposalId];
    }
    */

    function changeOwner(address _newOwner) public onlyOwner {
        members[_newOwner].isMember = true;
        members[_newOwner].votingPower = members[owner].votingPower;
        members[owner].isMember = false;
        owner = _newOwner;
    }

    function getMemberCount() public view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 0; i < memberAddresses.length; i++) {
            if (members[memberAddresses[i]].isMember) {
                count++;
            }
        }
        return count;
    }
    /*
    function getMember(address _member) public view returns (Member memory) {
        return members[_member];
    }
    */
}