pragma solidity ^0.8.0;

contract ProjectOrganization {

    // Define a struct to represent a project
    struct Project {
        address owner;
        string name;
        uint256 budget;
        mapping(address => bool) participants;
        mapping(address => uint256) contributions;
        mapping(address => bool) milestones;
        mapping(address => bool) rewards;
    }

    // Store all projects created by the organization
    mapping(uint256 => Project) public projects;
    uint256 public projectCount;

    // Events to notify when a new project is created and when someone joins a project
    event ProjectCreated(address indexed owner, uint256 indexed projectId, string name, uint256 budget);
    event JoinedProject(address indexed participant, uint256 indexed projectId, uint256 amount);
    event ProjectUpdated(uint256 indexed projectId, string name, uint256 budget);
    event ParticipantRemoved(uint256 indexed projectId, address participant);
    event MilestoneCreated(uint256 indexed projectId, string name);
    event MilestoneReached(uint256 indexed projectId, address indexed participant, string name);
    event RewardCreated(uint256 indexed projectId, string name);
    event RewardDistributed(uint256 indexed projectId, address indexed participant, string name);

    // Function to create a new project
    function createProject(string memory _name, uint256 _budget) public {
        projectCount++;
        /*
        projects[projectCount] = Project({
            owner: msg.sender,
            name: _name,
            budget: _budget
        });
        */
        projects[projectCount].owner = msg.sender;
        projects[projectCount].name = _name;
        projects[projectCount].budget = _budget;
        projects[projectCount].participants[msg.sender] = true;
        projects[projectCount].contributions[msg.sender] = 0;
        projects[projectCount].milestones[msg.sender] = false;
        projects[projectCount].rewards[msg.sender] = false;
        emit ProjectCreated(msg.sender, projectCount, _name, _budget);
    }

    // Function to join an existing project
    function joinProject(uint256 _projectId) public payable {
        Project storage project = projects[_projectId];
        require(project.owner != address(0), "Project does not exist");
        require(project.participants[msg.sender] == false, "Already a participant");
        require(msg.value == project.budget, "Contribution does not match budget");

        project.participants[msg.sender] = true;
        project.contributions[msg.sender] = msg.value;
        emit JoinedProject(msg.sender, _projectId, msg.value);
    }

    // Function to update an existing project
    function updateProject(uint256 _projectId, string memory _name, uint256 _budget) public {
        Project storage project = projects[_projectId];
        require(project.owner == msg.sender, "Only project owner can update project");

        project.name = _name;
        project.budget = _budget;
        emit ProjectUpdated(_projectId, _name, _budget);
    }

    // Function to remove a participant from a project
    function removeParticipant(uint256 _projectId, address _participant) public {
        Project storage project = projects[_projectId];
        require(project.owner == msg.sender, "Only project owner can remove participant");

        require(project.participants[_participant] == true, "Participant is not part of the project");

        project.participants[_participant] = false;
        uint256 contribution = project.contributions[_participant];
        project.contributions[_participant] = 0;
        payable(_participant).transfer(contribution);

        emit ParticipantRemoved(_projectId, _participant);
    }

    // Function to create a milestone for a project
    function createMilestone(uint256 _projectId, string memory _name) public {
        Project storage project = projects[_projectId];
        require(project.owner == msg.sender, "Only project owner can create milestone");

        project.milestones[_name] = true;
        emit MilestoneCreated(_projectId, _name);
    }

    // Function to mark a milestone as reached
    function reachMilestone(uint256 _projectId, address _participant, string memory _name) public {
    Project storage project = projects[_projectId];
    require(project.owner == msg.sender || project.participants[_participant] == true, "Only project owner or participant can mark milestone as reached");
    require(project.milestones[_name] == true, "Milestone does not exist");

    project.milestones[_name] = false;
    emit MilestoneReached(_projectId, _participant, _name);
}

// Function to create a reward for a project
function createReward(uint256 _projectId, string memory _name) public {
    Project storage project = projects[_projectId];
    require(project.owner == msg.sender, "Only project owner can create reward");

    project.rewards[_name] = true;
    emit RewardCreated(_projectId, _name);
}

// Function to distribute a reward to a participant
function distributeReward(uint256 _projectId, address _participant, string memory _name) public {
    Project storage project = projects[_projectId];
    require(project.owner == msg.sender, "Only project owner can distribute reward");

    require(project.rewards[_name] == true, "Reward does not exist");
    require(project.participants[_participant] == true, "Participant is not part of the project");

    project.rewards[_name] = false;
    uint256 reward = project.budget / 10; // Distribute 10% of the budget as reward
    project.contributions[_participant] += reward;
    emit RewardDistributed(_projectId, _participant, _name);
}

// Function to get the details of a project
function getProjectDetails(uint256 _projectId) public view returns (string memory, uint256, address) {
    Project storage project = projects[_projectId];
    require(project.owner != address(0), "Project does not exist");
    return (project.name, project.budget, project.owner);
}
}