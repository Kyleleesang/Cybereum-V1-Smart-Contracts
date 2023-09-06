const mocha = require('mocha');
const chai = require('chai');
const { assert, expect } = require('chai');
const ethers = require("ethers");
const Hardhat = require("hardhat");
require('dotenv').config();
const AlchemyApiKey = process.env.ALCHEMY_API_KEY;
const abi = require("../artifacts/contracts/FiatMilestoneTracker/FiatMilestoneTracker.sol/FiatMilestoneTracker.json").abi;
const bytecode = require("../artifacts/contracts/FiatMilestoneTracker/FiatMilestoneTracker.sol/FiatMilestoneTracker.json").bytecode;
const network = "goerli";
const expectEvent = require('@openzeppelin/test-helpers/src/expectEvent');

async function CreateMilestone(){
    const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
    const signer = new ethers.Wallet.createRandom();
    signer.connect(provider);
    const FiatHardhatMilestone = await Hardhat.ethers.getContractFactory("FiatMilestoneTracker");
    const FiatMilestoneContract = await FiatHardhatMilestone.deploy();

    const[Verifier, Contractor1, Contractor2, Contractor3, Contractor4] = await Hardhat.ethers.getSigners();
    const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
    const ContractorWallets = [Contractor1, Contractor2, Contractor3, Contractor4];

    //const MockContract = await Hardhat.ethers.getContractFactory("MockMilestoneTracker");
    //const MockMilestoneTracker= await MockContract.deploy();
    

    const now = Date.now();
    const deadline = now + (60 * 60 * 1000); // set deadline to 1 hour from now
    const amount = 1;
    //random document Hash could also be a IPFS CID
    const documentMessage = "My document hash";
    const documentHash = ethers.utils.id(documentMessage);
    //have the verifier sign the documentHash
    await Verifier.signMessage(documentHash);
    const description = ethers.utils.formatBytes32String("My milestone description");
    const penalty = 5;
    // 0 = Regular, 1 = Payment, The compiler will complain if you put in a string regular or payment
    const MileStoneType = 0;
    let FiatFirstMilestone = await FiatMilestoneContract.createMilestone( Contractors, Verifier.address, deadline, amount, documentHash, penalty, MileStoneType);
    return {FiatMilestoneContract, provider, FiatFirstMilestone, Contractors, ContractorWallets, Verifier, deadline, amount, documentHash, penalty, MileStoneType, provider, signer};
        
}

describe("FiatMilestone Tracker", function () {
    
    before(async function () {
        const[Signer, Verifier, Contractor1, Contractor2, Contractor3, Contractor4] = await Hardhat.ethers.getSigners();
        const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
        //Signer.connect(provider);
        const FiatHardhatMilestone = await Hardhat.ethers.getContractFactory("FiatMilestoneTracker");
        const FiatMilestoneContract = await FiatHardhatMilestone.deploy();
        const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
        const ContractorWallets = [Contractor1, Contractor2, Contractor3, Contractor4];
        
        const now = Date.now();
        const deadline = now + (60 * 60 * 1000); // set deadline to 1 hour from now
        const amount = 1;
        //random document Hash could also be a IPFS CID
        const documentMessage = "My document hash";
        const documentHash = ethers.utils.id(documentMessage);
        //have the verifier sign the documentHash
        await Verifier.signMessage(documentHash);
        const description = ethers.utils.formatBytes32String("My milestone description");
        const penalty = 5;
        // 0 = Regular, 1 = Payment, The compiler will complain if you put in a string regular or payment
        const MileStoneType = 0;
        let FirstMilestone = await FiatMilestoneContract.createMilestone( Contractors, Verifier.address, deadline, amount, documentHash, penalty, MileStoneType, {value: amount});
        
   
        //print the balance of the contractors
        //const MockContract = await Hardhat.ethers.getContractFactory("MockMilestoneTracker");
        //const MockMilestoneTracker = await MockContract.deploy();
        //console.log("Mock Milestone Tracker deployed to:", MockMilestoneTracker.address);
        //console.log("Hardhat Milestone deployed to:", FiatMilestoneContract.address);
        return {FiatMilestoneContract, FirstMilestone, Contractors, ContractorWallets, Verifier, deadline, amount, documentHash, penalty, MileStoneType, provider, Signer};
    });
    

    it("Should successfully create a new Milestone", async function () {
        const Verifier = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const now = Date.now();
        const deadline = now + (60 * 60 * 1000); // set deadline to 1 hour from now
        //It is important to set the amount to cover the gas fee otherwise the transaction won't go through
        const amount = 1000;
        //random document Hash could also be a IPFS CID
        const FiatHardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
        const FiatMilestoneContract = await FiatHardhatMilestone.deploy();
        const documentHash = ethers.utils.formatBytes32String("My document hash");
        const penalty = 5;
        // 0 = Regular, 1 = Payment, The compiler will complain if you put in a string regular or payment
        const MileStoneType = 0;
        const description = ethers.utils.formatBytes32String("My milestone description");
        const Contractor1 = new ethers.Wallet.createRandom();
        const Contractor2 = new ethers.Wallet.createRandom();
        const Contractor3 = new ethers.Wallet.createRandom();
        const Contractor4 = new ethers.Wallet.createRandom();
        const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
        let MilestoneCreated = await FiatMilestoneContract.createMilestone( Contractors, Verifier, deadline, amount, documentHash, penalty, MileStoneType, {value: amount});
        //console.log("This is the Milestone Created:", MilestoneCreated);
    });

    it("Should get and set the milestone value", async function () {
        const {FiatMilestoneContract, Contractors, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        const testAccount = new ethers.Wallet.createRandom();
        await FiatMilestoneContract.addAuthorizedAddress(testAccount.address);
        const numMilestones = await FiatMilestoneContract.numMilestones();
        await FiatMilestoneContract.setMilestoneValue(numMilestones - 1, 5); // set the value of the last milestone to 5
        const MilestoneValue = await FiatMilestoneContract.getMilestoneValue(numMilestones - 1);
        assert.equal(MilestoneValue, 5);

    });

    it("Shouldn't allow a non authorized address to set the milestone value", async function () {
        const {FiatMilestoneContract, ContractorWallets, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        const testAccount = ContractorWallets[0];
        const numMilestones = await FiatMilestoneContract.numMilestones();
        await expect(FiatMilestoneContract.connect(testAccount).setMilestoneValue(numMilestones - 1, 5)).to.be.revertedWith("Not authorized to perform this action.");
    });


    it("Should add an authorized address", async function () {
        const {FiatMilestoneContract, Contractors} = await CreateMilestone();
        const Contractor1 = Contractors[0];
        await FiatMilestoneContract.addAuthorizedAddress(Contractor1);
        const result = await FiatMilestoneContract.authorizedAddresses(Contractor1);
        assert.equal(result, true);
    });



    it("Should complete the Milestone", async function () {
        const {FiatMilestoneContract, Contractors, ContractorWallets, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        const Contractor1 = ContractorWallets[0];
        const verifierSignature = await Verifier.signMessage(ethers.utils.arrayify(documentHash));
        const ContractorSignature = await Contractor1.signMessage(documentHash);
        const numMilestones = await FiatMilestoneContract.numMilestones();
        expect(numMilestones).to.equal(1);
        await expect(FiatMilestoneContract.connect(Verifier).completeMilestone(numMilestones -1, verifierSignature, ContractorSignature)).not.to.be.reverted;
    });

    it("Shouldn't allow a non authorized address to complete the milestone", async function () {
        const {ContractorWallets, FiatMilestoneContract,  Verifier, documentHash} = await CreateMilestone();
        const Contractor1 = ContractorWallets[0];
        const verifierSignature = await Verifier.signMessage(ethers.utils.arrayify(documentHash));
        const ContractorSignature = await Contractor1.signMessage(documentHash);
        const numMilestones = await FiatMilestoneContract.numMilestones();
        expect(numMilestones).to.equal(1);
        await expect(FiatMilestoneContract.connect(Contractor1).completeMilestone(
            numMilestones -1, verifierSignature, ContractorSignature)).to.be.reverted;
    });



    it("Shouldn't allow a non authorized address to add an authorized address", async function () {
        const {ContractorWallets, FiatMilestoneContract,  Verifier, documentHash} = await CreateMilestone();
        const Contractor1 = ContractorWallets[0];
        const numMilestones = await FiatMilestoneContract.numMilestones();
        expect(numMilestones).to.equal(1);
        await expect(FiatMilestoneContract.connect(Contractor1).addAuthorizedAddress(
            Contractor1.address)).to.be.revertedWith("Not the admin");
    });

   
});