const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('VCDAO', function () {
  let VCDAO, vcdao, owner, addr1, addr2;

  beforeEach(async function () {
    VCDAO = await ethers.getContractFactory('VCDAO');
    [owner, addr1, addr2, _] = await ethers.getSigners();
    vcdao = await VCDAO.deploy();
    await vcdao.deployed();
  });

  describe('Deployment', function () {
    it('Should set the right owner', async function () {
      expect(await vcdao.owner()).to.equal(owner.address);
    });
  });

  // Describe 
  describe('Transactions', function () {
    // the previous tests are here...
  
    it('Should revoke a company', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).revokeCompany(addr1.address);
      const company = await vcdao.companies(addr1.address);
      expect(company.status).to.equal(0); // The status is Unverified after revocation
    });
  
    it('Should not revoke a company if not owner', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await expect(vcdao.connect(addr1).revokeCompany(addr1.address)).to.be.revertedWith("Ownable: caller is not the owner");
    });
  
    it('Should add a member', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      // Here we assume that the company met the quorum, you may want to add the corresponding logic in your test
      await vcdao.connect(owner).addMember(addr1.address);
      const company = await vcdao.companies(addr1.address);
      expect(company.status).to.equal(2); // The status is Member after adding as member
    });
  
    it('Should not add a member if not owner', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await expect(vcdao.connect(addr1).addMember(addr1.address)).to.be.revertedWith("Ownable: caller is not the owner");
    });
  
    // Add more tests as needed for other functions and edge cases...
  });

  describe('Disputes', function () {
    // the previous tests are here...
  
    it('Should create a dispute', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).addMember(addr1.address);
      await vcdao.connect(addr1).createDispute(addr1.address, "Test dispute");
      const dispute = await vcdao.disputes(addr1.address);
      expect(dispute.reason).to.equal("Test dispute");
    });
  
    it('Should not allow a non-member to create a dispute', async function () {
      await vcdao.connect(owner).addCompany(addr2.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await expect(vcdao.connect(addr2).createDispute(addr1.address, "Test dispute")).to.be.revertedWith("Company is not a member");
    });
  
    it('Should vote on a dispute', async function () {
      await vcdao.connect(owner).addCompany(addr2.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).addMember(addr2.address);
      await vcdao.connect(addr1).createDispute(addr2.address, "Test dispute");
      await vcdao.connect(addr1).voteOnDispute(addr2.address, true);
      const dispute = await vcdao.disputes(addr2.address);
      expect(dispute.yesVotes.toNumber()).to.equal(1);
    });
  
    it('Should not allow a non-member to vote on a dispute', async function () {
      await expect(vcdao.connect(addr2).voteOnDispute(addr1.address, true)).to.be.revertedWith("Company is not a member");
    });
  
    // Add more tests as needed for other functions and edge cases...
  });

  describe('Revocation', function () {
    // the previous tests are here...
  
    it('Should revoke a member', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).addMember(addr1.address);
      await vcdao.connect(owner).revokeMembership(addr1.address);
      const company = await vcdao.companies(addr1.address);
      expect(company.status.toNumber()).to.equal(1); // Status should be verified (1) instead of member (2)
    });
  
    it('Should not allow revoking a non-member', async function () {
      await vcdao.connect(owner).addCompany(addr2.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await expect(vcdao.connect(owner).revokeMembership(addr2.address)).to.be.revertedWith("Company is not a member");
    });
  
    it('Should revoke a company', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).revokeCompany(addr1.address);
      const company = await vcdao.companies(addr1.address);
      expect(company.status.toNumber()).to.equal(0); // Status should be unverified (0)
    });
  
    it('Should not allow revoking an unverified company', async function () {
      await vcdao.connect(owner).addCompany(addr2.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).revokeCompany(addr2.address);
      await expect(vcdao.connect(owner).revokeCompany(addr2.address)).to.be.revertedWith("Company is not verified");
    });
  
    // Add more tests as needed for other functions and edge cases...
  });

  describe('Dispute Handling', function () {
    // the previous tests are here...
  
    it('Should allow creating a dispute', async function () {
      await vcdao.connect(owner).addCompany(addr1.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).addMember(addr1.address);
      await vcdao.connect(owner).addCompany(addr2.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await vcdao.connect(owner).addMember(addr2.address);
      await vcdao.connect(addr2).createDispute(addr1.address, "Test dispute");
      const dispute = await vcdao.disputes(addr1.address);
      expect(dispute.reason).to.equal("Test dispute");
      expect(dispute.yesVotes.toNumber()).to.equal(0);
      expect(dispute.noVotes.toNumber()).to.equal(0);
      expect(dispute.resolved).to.equal(false);
    });
  
    it('Should allow voting on a dispute', async function () {
      await vcdao.connect(addr2).voteOnDispute(addr1.address, true);
      const dispute = await vcdao.disputes(addr1.address);
      expect(dispute.yesVotes.toNumber()).to.equal(1);
    });
  
    it('Should not allow voting on a dispute by a non-member', async function () {
      await vcdao.connect(owner).addCompany(addr3.address, "Test", "Test Office", "test@test.com", "www.test.com");
      await expect(vcdao.connect(addr3).voteOnDispute(addr1.address, true)).to.be.revertedWith("Company is not a member");
    });
  
    it('Should not allow voting on a dispute twice', async function () {
      await expect(vcdao.connect(addr2).voteOnDispute(addr1.address, true)).to.be.revertedWith("Already voted on this dispute");
    });
  
    // Add more tests as needed for other functions and edge cases...
  });  
});
