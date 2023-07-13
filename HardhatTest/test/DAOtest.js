const mocha = require('mocha');
const chai = require('chai');
const { assert, expect } = require('chai');
const ethers = require("ethers");
const Hardhat = require("hardhat");
require('dotenv').config();
const AlchemyApiKey = process.env.ALCHEMY_API_KEY;
const abi = require("../artifacts/contracts/ProjectDAO/ProjectDAO.sol/ProjectDAO.json").abi;
const bytecode = require("../artifacts/contracts/ProjectDAO/ProjectDAO.sol/ProjectDAO.json").bytecode;
const network = "goerli";
const expectEvent = require('@openzeppelin/test-helpers/src/expectEvent');


const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
//const HardhatDAO = await Hardhat.ethers.getContractFactory("ProjectDAO");
//const ProjectDAO = hardhatDAO.deploy();


describe("DAO Contract", function() {

  let daoContract;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function() {
    //const DAO = await Hardhat.ethers.getContractFactory("ProjectDAO");
    [owner, addr1, addr2, _] = await Hardhat.ethers.getSigners();
    daoContract = await DAO.deploy();
    await daoContract.deployed();
  });

  it("Should be able to create a role by owner", async function() {
    await daoContract.createRole("Test Role", addr1.address, true);
    let rolesCount = await daoContract.getRolesCount();
    expect(rolesCount).to.equal(1);
  });

  it("Should not be able to create a role by non-owner", async function() {
    await expect(daoContract.connect(addr1).createRole("Test Role", addr1.address, true)).to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("Should be able to create a member by owner", async function() {
    await daoContract.addMember(addr1.address, 2);
    let memberCount = await daoContract.getMemberCount();
    expect(memberCount).to.equal(1);
  });

  it("Should not be able to create a member by non-owner", async function() {
    await expect(daoContract.connect(addr1).addMember(addr1.address, 2)).to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("Should be able to create a proposal by a member", async function() {
    await daoContract.addMember(addr1.address, 2);
    await daoContract.connect(addr1).createProposal("Test Proposal", [1]);
    let proposalCount = await daoContract.getProposalCount();
    expect(proposalCount).to.equal(1);
  });

  it("Should not be able to create a proposal by a non-member", async function() {
    await expect(daoContract.connect(addr1).createProposal("Test Proposal", [1])).to.be.revertedWith("Only members can create proposals.");
  });

  it("Should be able to remove permissions by owner", async function() {
    await daoContract.createRole("Test Role", addr1.address, true);
    await daoContract.removePermission(1);
    let roleInfo = await daoContract.getRole(1);
    expect(roleInfo.active).to.equal(false);
  });
  
  it("Should not be able to remove permissions by non-owner", async function() {
    await daoContract.createRole("Test Role", addr1.address, true);
    await expect(daoContract.connect(addr1).removePermission(1)).to.be.revertedWith("Ownable: caller is not the owner");
  });
  
  it("Should be able to create a task by a member with appropriate role", async function() {
    await daoContract.createRole("Task Creator", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    let taskCount = await daoContract.getTaskCount();
    expect(taskCount).to.equal(1);
  });
  
  it("Should not be able to create a task by a member without appropriate role", async function() {
    await daoContract.addMember(addr1.address, 2);
    await expect(daoContract.connect(addr1).createTask("Test Task", "Task Description")).to.be.revertedWith("Permission denied.");
  });
  
  it("Should be able to update a task by a member with appropriate role", async function() {
    await daoContract.createRole("Task Updater", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    await daoContract.connect(addr1).updateTask(1, "Updated Task Description");
    let taskInfo = await daoContract.getTask(1);
    expect(taskInfo.description).to.equal("Updated Task Description");
  });
  
  it("Should not be able to update a task by a member without appropriate role", async function() {
    await daoContract.addMember(addr1.address, 2);
    await daoContract.createTask("Test Task", "Task Description");
    await expect(daoContract.connect(addr1).updateTask(1, "Updated Task Description")).to.be.revertedWith("Permission denied.");
  });
  
  it("Should be able to complete a task by a member with appropriate role", async function() {
    await daoContract.createRole("Task Completer", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    await daoContract.connect(addr1).completeTask(1);
    let taskInfo = await daoContract.getTask(1);
    expect(taskInfo.completed).to.equal(true);
  });
  
  it("Should not be able to complete a task by a member without appropriate role", async function() {
    await daoContract.addMember(addr1.address, 2);
    await daoContract.createTask("Test Task", "Task Description");
    await expect(daoContract.connect(addr1).completeTask(1)).to.be.revertedWith("Permission denied.");
  });
  
  it("Should not be able to access a task that does not exist", async function() {
    await expect(daoContract.getTask(1)).to.be.revertedWith("Task does not exist.");
  });
  
  it("Should not be able to access a role that does not exist", async function() {
    await expect(daoContract.getRole(1)).to.be.revertedWith("Role does not exist.");
  });
  
  it("Should not be able to access a proposal that does not exist", async function() {
    await expect(daoContract.getProposal(1)).to.be.revertedWith("Proposal does not exist.");
  });

  it("Should not be able to complete already completed tasks", async function() {
    await daoContract.createRole("Task Completer", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    await daoContract.connect(addr1).completeTask(1);
    await expect(daoContract.connect(addr1).completeTask(1)).to.be.revertedWith("Task already completed.");
  });
  
  it("Should not be able to update already completed tasks", async function() {
    await daoContract.createRole("Task Updater", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    await daoContract.connect(addr1).completeTask(1);
    await expect(daoContract.connect(addr1).updateTask(1, "Updated Task Description")).to.be.revertedWith("Task already completed.");
  });
  
  it("Should not be able to add a member with an inactive role", async function() {
    await daoContract.createRole("Inactive Role", addr1.address, false);
    await expect(daoContract.addMember(addr1.address, 1)).to.be.revertedWith("Role is inactive.");
  });
  
  it("Should not be able to create task without a description", async function() {
    await daoContract.createRole("Task Creator", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await expect(daoContract.connect(addr1).createTask("", "Task Description")).to.be.revertedWith("Task title is required.");
  });
  
  it("Should not be able to update task with an empty description", async function() {
    await daoContract.createRole("Task Updater", addr1.address, true);
    await daoContract.addMember(addr1.address, 1);
    await daoContract.connect(addr1).createTask("Test Task", "Task Description");
    await expect(daoContract.connect(addr1).updateTask(1, "")).to.be.revertedWith("Updated description is required.");
  });

});