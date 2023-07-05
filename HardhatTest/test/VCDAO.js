const { expect } = require('chai'); // Import the "expect" function from chai library

describe('VCDAO', function () {
  let VCDAO;
  let vcdao;
  let owner;
  let anchorOfTrust;
  let company1;
  let company2;
  let rest;

  beforeEach(async function () {
    VCDAO = await ethers.getContractFactory('VCDAO');
    [owner, anchorOfTrust, company1, company2, ...rest] = await ethers.getSigners();
    vcdao = await VCDAO.deploy();
    await vcdao.deployed();
    await vcdao.initialize(anchorOfTrust.address, 86400, 60, 604800);
  });

  describe('initialize', function () {
    it('sets the correct state variables', async function () {
      expect(await vcdao.anchorOfTrust()).to.equal(anchorOfTrust.address);
      expect(await vcdao.verificationTimeLimit()).to.equal(86400);
      expect(await vcdao.quorumPercentage()).to.equal(60);
      expect(await vcdao.minimumAuditInterval()).to.equal(604800);
    });
  });

  describe('addCompany', function () {
    it('adds a company', async function () {
      await vcdao.connect(anchorOfTrust).addCompany(company1.address, 'Company1', 'Office1', 'company1@example.com', 'www.example.com');
      let company = await vcdao.companies(company1.address);
      expect(company.name).to.equal('Company1');
      expect(company.registeredOffice).to.equal('Office1');
      expect(company.email).to.equal('company1@example.com');
      expect(company.website).to.equal('www.example.com');
      expect(company.status).to.equal(0);
    });

    it('emits a CompanyVerified event', async function () {
      await expect(vcdao.connect(anchorOfTrust).addCompany(company1.address, 'Company1', 'Office1', 'company1@example.com', 'www.example.com'))
        .to.emit(vcdao, 'CompanyVerified')
        .withArgs(company1.address, 'Company1');
    });
  });

  describe('addMember', function () {
    it('adds a member', async function () {
      // Verify the company before adding it as a member
      await vcdao.connect(anchorOfTrust).verifyCompany(company1.address);
  
      // Then try adding the member
      await vcdao.connect(anchorOfTrust).addMember(company1.address);
  
      // Now we expect the status to be 'Member' which is represented by number 2
      expect((await vcdao.companies(company1.address)).status).to.equal(2);
    });
  
    it('emits a MemberAdded event', async function () {
      // Verify the company before adding it as a member
      await vcdao.connect(anchorOfTrust).verifyCompany(company1.address);
  
      // Then try adding the member
      await expect(vcdao.connect(anchorOfTrust).addMember(company1.address))
        .to.emit(vcdao, 'MemberAdded')
        .withArgs(company1.address);
    });
  });  

  // Add the rest of your tests...
});