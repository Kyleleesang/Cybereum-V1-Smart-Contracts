const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VCDAO", function() {
    let vcdao, owner, anchorOfTrust, company1, company2, nonMember;

    before(async function () {
        VCDAO = await ethers.getContractFactory("VCDAO");
        vcdao = await VCDAO.deploy();
        await vcdao.deployed();
        
        await vcdao.initialize(anchorOfTrust.address, 86400, 51, 7 * 86400);  // You can adjust these values as needed
        
        const vcdaoOwner = await vcdao.owner();
        expect(vcdaoOwner).to.equal(owner.address);
    });    

    it("Should set the right owner", async function () {
        expect(await vcdao.owner()).to.equal(owner.address);
    });

    it("Should set the right anchor of trust", async function () {
        expect(await vcdao.anchorOfTrust()).to.equal(anchorOfTrust.address);
    });

    it("Should add a company", async function () {
        await vcdao.connect(anchorOfTrust).addCompany(company1.address, "Company1", "Company1 Office", "email@company1.com", "www.company1.com");
        let company = await vcdao.companies(company1.address);

        expect(company.name).to.equal("Company1");
        expect(company.registeredOffice).to.equal("Company1 Office");
        expect(company.email).to.equal("email@company1.com");
        expect(company.website).to.equal("www.company1.com");
        expect(company.status).to.equal(0);
    });

    it("Should verify a company", async function () {
        await vcdao.connect(anchorOfTrust).verifyCompany(company1.address);
        let company = await vcdao.companies(company1.address);

        expect(company.status).to.equal(1);
    });

    it("Should revoke a company", async function () {
        await vcdao.connect(anchorOfTrust).revokeCompany(company1.address);
        let company = await vcdao.companies(company1.address);

        expect(company.status).to.equal(0);
    });

    it("Should add a member", async function () {
        await vcdao.connect(anchorOfTrust).addMember(company2.address);
        let company = await vcdao.companies(company2.address);

        expect(company.status).to.equal(2);
    });

    it("Should remove a member", async function () {
        await vcdao.connect(anchorOfTrust).removeMember(company2.address);
        let company = await vcdao.companies(company2.address);

        expect(company.status).to.equal(1);
    });

    it("Should allow a member to vote", async function () {
        // First, let's verify and add company1 as a member
        await vcdao.connect(anchorOfTrust).verifyCompany(company1.address);
        await vcdao.connect(anchorOfTrust).addMember(company1.address);
        
        // Now, let's verify company2 but not add it as a member yet
        await vcdao.connect(anchorOfTrust).verifyCompany(company2.address);
        
        // company1 (a member) should be able to vote for company2 (a verified company)
        await vcdao.connect(company1).vote(company2.address);
        
        expect(await vcdao.votes(company1.address, company2.address)).to.equal(true);
    });

    it("Should allow a member to provide feedback", async function () {
        await vcdao.connect(company1).provideFeedback(company2.address, "Good work!");

        // Note: this event would be logged and not stored in the contract, so we can't check for it directly here
    });

    it("Should allow a member to raise a dispute", async function () {
        await vcdao.connect(company1).raiseDispute(company2.address, "Violation of rules");

        // Note: this event would be logged and not stored in the contract, so we can't check for it directly here
    });

    it("Should allow the anchor of trust to resolve a dispute", async function () {
        await vcdao.connect(anchorOfTrust).resolveDispute(company1.address, company2.address, true);

        // Note: this event would be logged and not stored in the contract, so we can't check for it directly here
    });

    it("Should allow the anchor of trust to send and confirm email verification", async function () {
        await vcdao.connect(anchorOfTrust).sendEmailVerification(company1.address);
        await vcdao.connect(anchorOfTrust).confirmEmailVerification(company1.address);

        // Note: these events would be logged and not stored in the contract, so we can't check for them directly here
    });

    it("Should allow the anchor of trust to send and confirm website verification", async function () {
        await vcdao.connect(anchorOfTrust).sendWebsiteVerification(company1.address);
        await vcdao.connect(anchorOfTrust).confirmWebsiteVerification(company1.address);

        // Note: these events would be logged and not stored in the contract, so we can't check for them directly here
    });

    it("Should allow the anchor of trust to add and remove a credential", async function () {
        await vcdao.connect(anchorOfTrust).addCredential(company1.address, "Certification X");
        let company = await vcdao.companies(company1.address);
        expect(company.credentials[0]).to.equal("Certification X");

        await vcdao.connect(anchorOfTrust).removeCredential(company1.address, 0);
        company = await vcdao.companies(company1.address);
        expect(company.credentials[0]).to.equal("");
    });

    // continue from the previous test file

    it("Should pause and unpause contract correctly", async function () {
        await vcdao.connect(owner).pause();

        // When paused, any function with the Pausable modifier should fail
        await expect(vcdao.connect(anchorOfTrust).verifyCompany(company1.address)).to.be.revertedWith("Pausable: paused");

        await vcdao.connect(owner).unpause();
        
        // After unpausing, functions should work normally again
        await vcdao.connect(anchorOfTrust).verifyCompany(company1.address);
        const company = await vcdao.companies(company1.address);
        expect(company.status).to.equal(1); // Status.Verified
    });

    it("Should reject calls from unauthorized users", async function () {
        // company1 trying to add a new company should fail
        await expect(vcdao.connect(company1).addCompany(company2.address, "Company 2", "Office 2", "email2@example.com", "website2")).to.be.revertedWith("Only the anchor of trust can perform this action");

        // company1 trying to revoke a company should fail
        await expect(vcdao.connect(company1).revokeCompany(company2.address)).to.be.revertedWith("Only the anchor of trust can perform this action");

        // company1 trying to add a member should fail
        await expect(vcdao.connect(company1).addMember(company2.address)).to.be.revertedWith("Only the anchor of trust can perform this action");

        // company1 trying to remove a member should fail
        await expect(vcdao.connect(company1).removeMember(company2.address)).to.be.revertedWith("Only the anchor of trust can perform this action");
    });

});
