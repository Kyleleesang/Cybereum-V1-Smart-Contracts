const mocha = require('mocha');
const chai = require('chai');
const { assert, expect } = require('chai');
const ethers = require("ethers");
const Hardhat = require("hardhat");
require('dotenv').config();
const AlchemyApiKey = process.env.ALCHEMY_API_KEY;
const abi = require("../artifacts/contracts/MilestoneTracker/MileStoneTracker.sol/MilestoneTracker.json").abi;
const bytecode = require("../artifacts/contracts/MilestoneTracker/MileStoneTracker.sol/MilestoneTracker.json").bytecode;
const network = "goerli";
const expectEvent = require('@openzeppelin/test-helpers/src/expectEvent');

async function CreateMilestone(){
    const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
    const signer = new ethers.Wallet.createRandom();
    signer.connect(provider);
    //const Verifier = new ethers.Wallet.createRandom();
    const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
    const MilestoneContract = await HardhatMilestone.deploy();
    //const Contractor1 = new ethers.Wallet.createRandom();
    //const Contractor2 = new ethers.Wallet.createRandom();
    //const Contractor3 = new ethers.Wallet.createRandom();
    //const Contractor4 = new ethers.Wallet.createRandom();
    const[Verifier, Contractor1, Contractor2, Contractor3, Contractor4] = await Hardhat.ethers.getSigners();
    const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
    const ContractorWallets = [Contractor1, Contractor2, Contractor3, Contractor4];

    const MockContract = await Hardhat.ethers.getContractFactory("MockMilestoneTracker");
    const MockMilestoneTracker= await MockContract.deploy();
    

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
    let FirstMilestone = await MilestoneContract.createMilestone(description, Contractors, Verifier.address, deadline, amount, documentHash, penalty, MileStoneType);
    return {MilestoneContract, provider, MockMilestoneTracker, FirstMilestone, Contractors, ContractorWallets, Verifier, deadline, amount, documentHash, penalty, MileStoneType, provider, signer};
        
}


describe("Milestone Tracker",  function () {

    before(async function () {
        const[Signer, Verifier, Contractor1, Contractor2, Contractor3, Contractor4] = await Hardhat.ethers.getSigners();
        const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
        //Signer.connect(provider);
        const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
        const MilestoneContract = await HardhatMilestone.deploy();
        const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
        const ContractorWallets = [Contractor1, Contractor2, Contractor3, Contractor4];
        console.log("Signer Balance:", await Signer.getBalance());
        console.log("Verifier Balance:", await Verifier.getBalance());
        console.log("Contractor1 Balance:", await Contractor1.getBalance());
        console.log("Contractor2 Balance:", await Contractor2.getBalance());
        console.log("Contractor3 Balance:", await Contractor3.getBalance());
        console.log("Contractor4 Balance:", await Contractor4.getBalance());
        
    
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
        let FirstMilestone = await MilestoneContract.createMilestone(description, Contractors, Verifier.address, deadline, amount, documentHash, penalty, MileStoneType);
        
   
            //print the balance of the contractors
        const MockContract = await Hardhat.ethers.getContractFactory("MockMilestoneTracker");
        const MockMilestoneTracker = await MockContract.deploy();
        console.log("Mock Milestone Tracker deployed to:", MockMilestoneTracker.address);

        
        const milestones = await MilestoneContract.numMilestones();
        console.log("Number of Milestones:", milestones);

        console.log("Hardhat Milestone deployed to:", MilestoneContract.address);
        return {MilestoneContract, FirstMilestone, Contractors, ContractorWallets, Verifier, deadline, amount, documentHash, penalty, MileStoneType, provider, Signer};
    });
    

    it("Should successfully create a new Milestone", async function () {
        const Verifier = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const now = Date.now();
        const deadline = now + (60 * 60 * 1000); // set deadline to 1 hour from now
        const amount = 1000;
        //random document Hash could also be a IPFS CID
        const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
        const MilestoneContract = await HardhatMilestone.deploy();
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
        //call createMilestone from the solidity contract
        let MilestoneCreated = await MilestoneContract.createMilestone(description, Contractors, Verifier, deadline, amount, documentHash, penalty, MileStoneType);
        console.log("This is the Milestone Created:", MilestoneCreated);
    });

    /*This includes the NFT, will refactor later
    it("Should successfully update a payment Milestone", async function () {
        let Verifier = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const testDocumentHash = "0x80997970c51812dc3a010c7d01b50e0d17dc7956";
        const MilestoneTest = await MilestoneContract.createMilestone(Contractors, Verifier, 5, 100, testDocumentHash, 6, Regular);
        await MilestoneContract.updatePaymentMilestone(MilestoneTest, amountPaid, sender);
        //assert that the milestone has paid out 50 wei to all the contractors in the milestone
        assert.equal(balance1, 50);
        assert.equal(balance2, 50);
        assert.equal(balance3, 50);
        assert.equal(balance4, 50);
        //later check to see that the completion NFT has been awarded
    });
    */
    
    /*
    it("Should successfully decrease someone's reputation", async function () {
        const MilestoneContract = await CreateMilestone();
        const Contractor1 = new ethers.Wallet.createRandom();
        await MilestoneContract.updateReputation(Contractor1.address, 1);
        await MilestoneContract.updateReputation(Contractor1.address, -1);
        const reputation = await MilestoneContract.contractorReputations(Contractor1.address);
        assert (reputation == 0);
    });

    it ("Should successfully increase someone's reputation", async function () {
        const MilestoneContract = await CreateMilestone();
        const Contractor1 = new ethers.Wallet.createRandom();
        await MilestoneContract.updateReputation(Contractor1.address, 1);
        const reputation = await MilestoneContract.contractorReputations(Contractor1.address);
        assert (reputation == 1);
    });
    */
    

    /* This includes the NFT, will refactor later
    it("Should only let a valid verfier update a payment Milestone", async function () {
        await MilestoneContract.addAuthorizedAddress(Verifier);
        await MilestoneContract.updateMilestone(1, 5, Verifier);
    });
    */ 

    it("Should get and set the milestone value", async function () {
        const {MilestoneContract, Contractors, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        const testAccount = new ethers.Wallet.createRandom();
        await MilestoneContract.addAuthorizedAddress(testAccount.address);
        const numMilestones = await MilestoneContract.numMilestones();
        await MilestoneContract.setMilestoneValue(numMilestones - 1, 5); // set the value of the last milestone to 5
        const MilestoneValue = await MilestoneContract.getMilestoneValue(numMilestones - 1);
        assert.equal(MilestoneValue, 5);

    });

    

    /* This includes the NFT, will refactor later
    it("Should Mint an NFT Token" async function () {
        await MilestoneContract.mintNFTToken(FirstMilestone,)
    });
    */
   /*
    describe("increaseContractorReputation", function() {
        it("should increase the reputation of a contractor by 1", async function() {
          const initialReputation = await MilestoneContract.getContractorReputation(Contractor1);
          await MilestoneContract.increaseContractorReputation(Contractor1, 1);
          const newReputation = await MilestoneContract.getContractorReputation(Contractor1);
          assert.equal(newReputation, initialReputation + 1);
        });
      });
      */


    it("Should add an authorized address", async function () {
        const {MilestoneContract, Contractors} = await CreateMilestone();
        const Contractor1 = Contractors[0];
        await MilestoneContract.addAuthorizedAddress(Contractor1);
        const result = await MilestoneContract.authorizedAddresses(Contractor1);
        assert.equal(result, true);
    });

    it("Should complete the Milestone", async function () {
        const {MilestoneContract, Contractors, ContractorWallets, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        const Contractor1 = ContractorWallets[0];
        //const PredocumentHash = ethers.utils.formatBytes32String("My document hash");
        //const documentHash = await Verifier.signMessage(PredocumentHash);
        //const verifierSignature = await Verifier.signMessage(documentHash);
        const verifierSignature = await Verifier.signMessage(ethers.utils.arrayify(documentHash));
        const ContractorSignature = await Contractor1.signMessage(documentHash);
        const numMilestones = await MilestoneContract.numMilestones();
        expect(numMilestones).to.equal(1);
        await expect(MilestoneContract.connect(Verifier).completeMilestone(numMilestones -1, verifierSignature, ContractorSignature));
    });



/*
    it("Shouldn't let an unauthorized address access any authorized functions", async function () {
        const {MilestoneContract, provider, Contractors, ContractorWallets, Verifier} = await CreateMilestone();
        const [unAuthorizedAddress, authorizedAddress1, authorizedAddress2, authorizedAddress3] = await Hardhat.ethers.getSigners();
        await MilestoneContract.addAuthorizedAddress(authorizedAddress1);
        await MilestoneContract.addAuthorizedAddress(authorizedAddress2);
        await MilestoneContract.addAuthorizedAddress(authorizedAddress3);
        //expect to throw an error when AuthorizedAddresses[0] tries to call decreaseContractorReputation
        await expect(MilestoneContract.connect(unAuthorizedAddress).decreaseContractorReputation(authorizedAddress1.address, 1)).to.be.revertedWith("Not an authorized address");

    });
    */
    it("Shouldn't let an unauthorized address access any authorized functions", async function () {
        const {MilestoneContract, provider, Contractors, ContractorWallets, Verifier} = await CreateMilestone();
        const [unAuthorizedAddress, authorizedAddress1, authorizedAddress2, authorizedAddress3] = await Hardhat.ethers.getSigners();
        await MilestoneContract.addAuthorizedAddress(authorizedAddress1.address);
        await MilestoneContract.addAuthorizedAddress(authorizedAddress2.address);
        await MilestoneContract.addAuthorizedAddress(authorizedAddress3.address);
        //expect to throw an error when AuthorizedAddresses[0] tries to call decreaseContractorReputation
        await expect(MilestoneContract.connect(unAuthorizedAddress).decreaseContractorReputation(authorizedAddress1.address, 1)).to.be.revertedWith("Not an authorized address");
    });
    
    //Requires NFT Functionality
    /*
    it("Should pay the Milestone", async function () {
        const Milestone = await MilestoneContract.payMilestone();
    });
    */

    //Internal function, can't directly call/test
    it("Should get the contractors paid", async function () {
    const {MilestoneContract, Contractors, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
    const numMilestones = await MilestoneContract.numMilestones();
    //4 contractors should have 25 each
    let Contractor1 = Contractors[0];
    let balance1 = await Contractor1.getBalance();
    let Contractor2 = Contractors[1];
    let balance2 = await Contractor2.getBalance();
    let Contractor3 = Contractors[2];
    let balance3 = await Contractor3.getBalance();
    let Contractor4 = Contractors[3];
    let balance4 = await Contractor4.getBalance();
    assert.equal(balance1, 25);
    assert.equal(balance2, 25);
    assert.equal(balance3, 25);
    assert.equal(balance4, 25);
    });

    it("Should get the verifiers paid", async function () {
        const {MockMilestoneTracker, provider, MilestoneContract, Contractors, Verifier, documentHash, description, FirstMilestone} = await CreateMilestone();
        await MockMilestoneTracker.mockPayVerifiers();
        //catch the event MilestonePaid


    });


    });