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

//const HardhatContract = new ethers.Contract(address, abi, signer);
//const provider = new ethers.provider.JsonRpcProvider(`https://<network>.alchemyapi.io/v2/YOUR-API-KEY`);


// //----------------------------------------------------------------------------------
// async function CreateMilestone(){
//     const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
//     const signer = new ethers.Wallet.createRandom();
//     signer.connect(provider);
//     const Verifier = new ethers.Wallet.createRandom();

//     const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
//     const HardhatContract = await HardhatMilestone.deploy();

//     const Contractor1 = new ethers.Wallet.createRandom();
//     const Contractor2 = new ethers.Wallet.createRandom();
//     const Contractor3 = new ethers.Wallet.createRandom();
//     const Contractor4 = new ethers.Wallet.createRandom();
//     const Contractors = [Contractor1.address, Contractor2.address, Contractor3.address, Contractor4.address];
//     const ContractorWallets = [Contractor1, Contractor2, Contractor3, Contractor4];

//     const now = Date.now();
//     const deadline = now + (60 * 60 * 1000); // set deadline to 1 hour from now
//     const amount = 1000;

//     //random document Hash could also be a IPFS CID
//     const documentMessage = "My document hash";
//     const documentHash = ethers.utils.id(documentMessage);

//     //have the verifier sign the documentHash
//     await Verifier.signMessage(documentHash);
//     const description = ethers.utils.formatBytes32String("My milestone description");
//     const penalty = 5;

//     // 0 = Regular, 1 = Payment, The compiler will complain if you put in a string regular or payment
//     const MileStoneType = 0;
//     let FirstMilestone = await HardhatContract.createMilestone(description, Contractors, Verifier.address, deadline, amount, documentHash, penalty, MileStoneType);
//     return {HardhatContract, FirstMilestone, Contractors, ContractorWallets, Verifier, deadline, amount, documentHash, penalty, MileStoneType, provider, signer};
// }
// //----------------------------------------------------------------------------------

describe("Milestone Tracker", async function () {
  
    const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
    const signer = new ethers.Wallet.createRandom();
    const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
    const HardhatContract = await HardhatMilestone.deploy();
    console.log("Hardhat Milestone deployed to:", HardhatContract.address);
    const Contractor1 = new ethers.Wallet.createRandom();
    const Contractor2 = new ethers.Wallet.createRandom();
    const Contractor3 = new ethers.Wallet.createRandom();
    const Contractor4 = new ethers.Wallet.createRandom();
    const Contractors = [Contractor1, Contractor2, Contractor3, Contractor4];
    const Verifier = new ethers.Wallet.createRandom();
    
    /*
    before(async function () {
        //const testPrivateKey = "0x0123456789012345678901234567890123456789012345678901234567890123";'
    
        const provider = new ethers.providers.AlchemyProvider(network, AlchemyApiKey);
        const signer = new ethers.Wallet.createRandom();
        //console.log the signer and provider
        console.log("Signer: ", signer);
        //console.log("Provider: ", provider);
        //const signer = await ethers.getSigner();

        const HardhatMilestone = await Hardhat.ethers.getContractFactory("MilestoneTracker");
        const HardhatContract = await HardhatMilestone.deploy();
        console.log("Hardhat Milestone deployed to:", HardhatContract.address);

        //const MileStoneFactory = new ethers.ContractFactory(abi, bytecode, signer);
        //const HardhatContract = await MileStoneFactory.deploy();
        //await HardhatContract.deployed();
        //console.log("Milestone deployed to:", HardhatContract.address);

        const Contractor1 = new ethers.Wallet.createRandom();
        const Contractor2 = new ethers.Wallet.createRandom();
        const Contractor3 = new ethers.Wallet.createRandom();
        const Contractor4 = new ethers.Wallet.createRandom();
        const Contractors = [Contractor1, Contractor2, Contractor3, Contractor4];
        const Verifier = new ethers.Wallet.createRandom();
        
        let deadline = 9999999999999;
        let amount = 10000;
        console.log(HardhatContract.signer);
        //console.log(HardhatContract.signer);
        console.log("Contractors: ", Contractors);
        //let FirstMilestone = await HardhatContract.createMilestone(Contractors, Verifier, deadline, amount, documentHash, penalty, MileStoneType, { gasLimit: 500000 });
    });
    */

    it("Should successfully create a new Milestone", async function () {
        const Verifier = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        //random solidity block number
        const deadline = 123456789;
        const amount = 1000;
        //random document Hash could also be a IPFS CID
        const documentHash = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const penalty = 5;
        const MileStoneType = "Regular";
        //call createMilestone from the solidity contract
        let MilestoneCreated = await HardhatContract.createMilestone(Contractors, Verifier, deadline, amount, documentHash, penalty, MileStoneType);
        console.log(MilestoneCreated);
    });

    /*This includes the NFT, will refactor later
    it("Should successfully update a payment Milestone", async function () {
        let Verifier = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const testDocumentHash = "0x80997970c51812dc3a010c7d01b50e0d17dc7956";
        const MilestoneTest = await HardhatContract.createMilestone(Contractors, Verifier, 5, 100, testDocumentHash, 6, Regular);
        await HardhatContract.updatePaymentMilestone(MilestoneTest, amountPaid, sender);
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
        await HardhatContract.increaseContractorReputation(Contractor1, 1);
        await HardhatContract.decreaseContractorReputation(Contractor1, 1);
        const reputation = await HardhatContract.getContractorReputation(Contractor1);
        assert (reputation == 0);
    });

    it ("Should successfully increase someone's reputation", async function () {
        await HardhatContract.increaseContractorReputation(Contractor1, 1);
        const reputation = await HardhatContract.getContractorReputation(Contractor1);
        assert (reputation == 1);
    });
    */

    /* This includes the NFT, will refactor later
    it("Should only let a valid verfier update a payment Milestone", async function () {
        await HardhatContract.addAuthorizedAddress(Verifier);
        await HardhatContract.updateMilestone(1, 5, Verifier);
    });
    */ 

    it("Should get and set the milestone value", async function () {
        await HardhatContract.addAuthorizedAddress()
        const Milestone = await HardhatContract.createMilestone(Contractors, Verifier, 123456789, 5, documentHash, 5, Regular);
        await HardhatContract.setMilestoneValue(FirstMilestone, 5);
        const MilestoneValue = await HardhatContract.getMilestoneValue(Milestone);
        assert.equal(MilestoneValue, 5);
    });

    /* This includes the NFT, will refactor later
    it("Should Mint an NFT Token" async function () {
        await HardhatContract.mintNFTToken(FirstMilestone,)
    });
    */
   /*
    describe("increaseContractorReputation", function() {
        it("should increase the reputation of a contractor by 1", async function() {
          const initialReputation = await HardhatContract.getContractorReputation(Contractor1);
          await HardhatContract.increaseContractorReputation(Contractor1, 1);
          const newReputation = await HardhatContract.getContractorReputation(Contractor1);
          assert.equal(newReputation, initialReputation + 1);
        });
      });
      */


    it("Should add an authorized address", async function () {
        await HardhatContract.addAuthorizedAddress(Contractor1);
        assert.equal(await HardhatContract.isAuthorizedAddress(Contractor1), true);
    });

    it("Should complete the Milestone", async function () {
        //get the verifier's signature
        const verifierSignature = await Verifier.signMessage(documentHash);
        //get the contractor's signature
        const ContractorSignature = await Contractor1.signMessage(documentHash);
        const Milestone = await HardhatContract.completeMilestone(1, verifierSignature, ContractorSignature);
    });


    it("Shouldn't let an unauthorized address access any authorized functions", async function () {
        const authorizedAddress1 = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8";
        const authorizedAddress2 = "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc";
        const authorizedAddress3 = "0x90f79bf6eb2c4f870365e785982e1f101e93b906";
        const AuthorizedAddresses = [authorizedAddress1, authorizedAddress2, authorizedAddress3];

    });
    //Requires NFT Functionality
    /*
    it("Should pay the Milestone", async function () {
        const Milestone = await HardhatContract.payMilestone();
    });
    */

    it("Should get the contractors paid", async function () {
    const testMilestone = await HardhatContract.createMilestone(Contractors, Verifier, 123456789, 100, documentHash, 6, Regular);
    await HardhatContract.payContractors(testMilestone, 100);    
    //4 contractors should have 25 each
    assert.equal(balance1, 25);
    assert.equal(balance2, 25);
    assert.equal(balance3, 25);
    assert.equal(balance4, 25);
    });

    it("Should pay the verifiers", async function () {
        const testMilestone = await HardhatContract.createMilestone(Contractors, Verifier, 123456789, 100, documentHash, 6, Regular);
        await HardhatContract.payVerifiers();
        //verifer should get 10% of the milestone
        const verifierBalance = await provider.getBalance(Verifier);
        assert(verifierBalance == 10);
    });


    });