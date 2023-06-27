const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PPC2000 Contract", function() {
  let PPC2000;
  let ppc2000;
  let owner, architect, contractor1, contractor2, totalPhases;
  
  beforeEach(async function() {
    PPC2000 = await ethers.getContractFactory("PPC2000");
    [owner, architect, contractor1, contractor2] = await ethers.getSigners();
    totalPhases = 3; // or any number you want
    ppc2000 = await PPC2000.deploy(owner.address, architect.address, contractor1.address, contractor2.address, totalPhases);
    await ppc2000.deployed();
  });

  describe("Signatures", function() {
    it("Should allow parties to sign contract", async function() {
      await ppc2000.connect(owner).signContract();
      await ppc2000.connect(architect).signContract();
      await ppc2000.connect(contractor1).signContract();
      await ppc2000.connect(contractor2).signContract();

      expect(await ppc2000.contractSignedByAll()).to.equal(true);
    });
  });

  describe("Project Phases", function() {
    it("Should allow owner to update deadline", async function() {
      const newDeadline = 1640995200; // timestamp for 1st January 2023
      await ppc2000.connect(owner).updateDeadline(0, newDeadline);
      
      expect(await ppc2000.getDeadline(0)).to.equal(newDeadline);
    });

  it("Should allow architect to start and complete phase", async function() {
      await ppc2000.connect(architect).startPhase(0);
      await ppc2000.connect(architect).completePhase(0);

      expect((await ppc2000.connect(architect).checkQuality(0))).to.equal(2); // 2 corresponds to the "Completed" state in the enum
  });

  });

  it("Should allow architect to set amount due and owner to release payment", async function() {
    const amountDue = ethers.utils.parseEther("10.0"); // 10 ether

    await ppc2000.connect(architect).startPhase(0);
    await ppc2000.connect(architect).completePhase(0);
    await ppc2000.connect(architect).setAmountDue(0, amountDue);
    
    // Adding try-catch to handle potential exceptions
    try {
        await ppc2000.connect(owner).releasePayment(0, amountDue);
    } catch (error) {
        console.log("The owner does not have enough funds to release payment: ", error.message);
    }
  
    expect(await ppc2000.getAmountDue(0)).to.equal(0);
  });
});