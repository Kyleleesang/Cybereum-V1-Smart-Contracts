// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "../ProjectDAO/ProjectDAO.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";




contract DisputeDAO  {
    /*
    
    address public owner;
    ProjectDAO public projectDAO;
    constructor(address _projectDAO) {
        //set owner
        owner = msg.sender;
        //set projectDAO
        projectDAO = ProjectDAO(_projectDAO);
    }
        
    mapping(uint256 => ProposalDispute) public proposalDisputes;
    mapping(uint256 => bool) public proposalDisputeResolved;
    mapping(uint256 => mapping(address => bool)) public proposalDisputeVoted;
    mapping(uint256 => mapping(address => bool)) public proposalDisputeVotedFor;
    mapping(uint256 => mapping(address => bool)) public proposalDisputeVotedAgainst;
    uint256 public currentProposalDisputeId = 1;

    struct ProposalDispute {
        uint256 id;
        uint256 proposalId;
        uint256 disputeDeadline;
        bool resolved;
        //mapping(address => bool) voted;
        //mapping(address => bool) hasVotedFor;
        //mapping(address => bool) hasVotedAgainst;
        uint256 votesFor;
        uint256 votesAgainst;
        string description;
        uint256 milestoneId;
    }
    /*
        function disputeProposal(uint256 _proposalId, string memory _description) public onlyMember {
        //require(!proposals[_proposalId].executed, "Proposal has already been executed.");
        ProjectDAO.Proposal memory proposal = projectDAO.proposals[_proposalId];
        require(!projectDAO.proposals[_proposalId].executed, "Proposal has already been executed.");
        require(!projectDAO.proposalDisputes[_proposalId].resolved, "Proposal dispute has already been resolved.");
        uint256 milestoneId = projectDAO.proposals[_proposalId].milestoneId;
        require(projectDAO.proposalMembersWhoCanVote[milestoneId][msg.sender], "Only members specific to the milestone can initiate a dispute.");
        ProposalDispute storage dispute = proposalDisputes[currentProposalDisputeId];
        dispute.id = currentProposalDisputeId;
        dispute.proposalId = _proposalId;
        dispute.disputeDeadline = block.timestamp + (projectDAO.votingPeriod / 2);
        dispute.description = _description;
        dispute.votesFor = 0;
        dispute.votesAgainst = 0;
        ProposalDispute storage newDispute = proposalDisputes[currentProposalDisputeId];
        newDispute.id = dispute.id;
        newDispute.proposalId = dispute.proposalId;
        newDispute.disputeDeadline = dispute.disputeDeadline;
        newDispute.resolved = dispute.resolved;
        newDispute.description = dispute.description;
        newDispute.votesFor = dispute.votesFor;
        newDispute.votesAgainst = dispute.votesAgainst;

        ProjectDAO.Proposal storage proposal = projectDAO.proposals[_proposalId];
        projectDAO.proposalMembersWhoCanVote[proposal.id][msg.sender] = true;
        projectDAO.currentProposalDisputeId++;
    } 
    */
    
    /*
     function disputeProposal(uint256 _proposalId, string memory _description) public onlyMember {
        ProjectDAO.Proposal memory proposal = ProjectDAO.Proposal{
        require(!proposal.executed, "Proposal has already been executed.");
        require(!proposalDisputes[_proposalId].resolved, "Proposal dispute has already been resolved.");
        uint256 milestoneId = projectDAO.proposals[_proposalId].milestoneId;
        require(projectDAO.proposalMembersWhoCanVote[milestoneId][msg.sender], "Only members specific to the milestone can initiate a dispute.");
        ProposalDispute memory dispute = proposalDisputes[currentProposalDisputeId];
        dispute.id = currentProposalDisputeId;
        dispute.proposalId = _proposalId;
        dispute.disputeDeadline = block.timestamp + (projectDAO.votingPeriod / 2);
        dispute.description = _description;
        dispute.votesFor = 0;
        dispute.votesAgainst = 0;
        ProposalDispute storage newDispute = proposalDisputes[currentProposalDisputeId];
        newDispute.id = dispute.id;
        newDispute.proposalId = dispute.proposalId;
        newDispute.disputeDeadline = dispute.disputeDeadline;
        newDispute.resolved = dispute.resolved;
        newDispute.description = dispute.description;
        newDispute.votesFor = dispute.votesFor;
        newDispute.votesAgainst = dispute.votesAgainst;

        projectDAO.proposalMembersWhoCanVote[projectDAO.proposals[_proposalId].id][msg.sender] = true;
        currentProposalDisputeId++;
    }
    */
    /*
    function getDispute(uint256 _disputeID) public view returns (ProposalDispute memory dispute) {
        return proposalDisputes[_disputeID];
    }
    
    function voteOnProposalDispute(uint256 _proposalDisputeId, bool _vote) public onlyMember {
        ProposalDispute storage dispute = proposalDisputes[_proposalDisputeId];
        require(!proposalDisputeVoted[_proposalDisputeId][msg.sender], "Already voted on this dispute.");
        require(!proposalDisputeResolved[_proposalDisputeId], "Dispute has already been resolved.");
        //require(!dispute.voted[msg.sender], "Already voted on this dispute.");
        //require(!dispute.resolved, "Dispute has already been resolved.");
        uint256 milestoneId = dispute.milestoneId;
        ProjectDAO.Milestone storage milestone = projectDAO.milestones[milestoneId - 1];
        require(projectDAO.proposalMembersWhoCanVote[milestoneId][msg.sender], "Only milestone-specific members can vote on this dispute.");

        if (_vote) {
            dispute.votesFor++;
            dispute.hasVotedFor[msg.sender] = true;
        } else {
            dispute.votesAgainst++;
            dispute.hasVotedAgainst[msg.sender] = true;
        }
        dispute.voted[msg.sender] = true;
        if (dispute.votesFor > dispute.votesAgainst && dispute.votesFor >= (milestone.membersWhoCanVoteCount / 2) + 1) {
            resolveProposalDispute(dispute.id, true);
        } else if (dispute.votesAgainst > dispute.votesFor && dispute.votesAgainst >= (milestone.membersWhoCanVoteCount / 2) + 1) {
            resolveProposalDispute(dispute.id, false);
        }
    }

    function resolveProposalDispute(uint256 _disputeId, bool _resolved) public onlyRole("owner") {
        ProposalDispute storage dispute = proposalDisputes[_disputeId];
        require(block.timestamp > dispute.disputeDeadline, "The voting period has not yet ended.");
        require(!dispute.resolved, "Dispute has already been resolved.");
        dispute.resolved = true;
        if (_resolved) {
            ProjectDAO.Proposal storage proposal = projectDAO.proposals[dispute.proposalId];
            proposal.proposalPassed = true;
            // execute proposal here
        }
    }
    
    modifier onlyMember() {
        require(projectDAO.members[msg.sender].exists, "Only members can call this function.");
        _;
    }

    modifier onlyRole(string memory _role) {
        require(projectDAO.members[msg.sender].exists, "Only members can call this function.");
        require(projectDAO.members[msg.sender].role == _role, "Only members with the correct role can call this function.");
        _;
    }
*/
}