const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('VCDAO', function () {
    let VCDAO;
    let vcdao;
    let owner;
    let anchorOfTrust;
    let member1;
    let member2;

    beforeEach(async () => {
        VCDAO = await ethers.getContractFactory('VCDAO');
        [owner, anchorOfTrust, member1, member2, ...addrs] = await ethers.getSigners();

        vcdao = await VCDAO.deploy();
        await vcdao.initialize(anchorOfTrust.address, 600, 50, 1000);
    });

    describe('vote', function () {
        beforeEach(async () => {
            // Add companies and make them verified and members for the test cases
            await vcdao.connect(anchorOfTrust).addCompany(member1.address, "Company1", "Office1", "company1@example.com", "www.company1.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member1.address);
            await vcdao.connect(anchorOfTrust).addMember(member1.address);
            
            await vcdao.connect(anchorOfTrust).addCompany(member2.address, "Company2", "Office2", "company2@example.com", "www.company2.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member2.address);
            await vcdao.connect(anchorOfTrust).addMember(member2.address);
        });

        it('should allow a member to vote for another member', async function () {
            await vcdao.connect(member1).vote(member2.address);
            expect(await vcdao.votes(member1.address, member2.address)).to.be.true;
        });

        it('should not allow a member to vote for a non-member', async function () {
            await expect(vcdao.connect(member1).vote(addrs[0].address)).to.be.revertedWith("Company is not verified");
        });
    });

    describe('provideFeedback', function () {
        beforeEach(async () => {
            await vcdao.connect(anchorOfTrust).addCompany(member1.address, "Company1", "Office1", "company1@example.com", "www.company1.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member1.address);
            await vcdao.connect(anchorOfTrust).addMember(member1.address);

            await vcdao.connect(anchorOfTrust).addCompany(member2.address, "Company2", "Office2", "company2@example.com", "www.company2.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member2.address);
            await vcdao.connect(anchorOfTrust).addMember(member2.address);
        });

        it('should allow a member to provide feedback on another company', async function () {
            await expect(vcdao.connect(member1).provideFeedback(member2.address, "Feedback text"))
                .to.emit(vcdao, 'FeedbackProvided')
                .withArgs(member1.address, member2.address, "Feedback text");
        });

        it('should not allow a non-member to provide feedback', async function () {
            await expect(vcdao.connect(addrs[0]).provideFeedback(member2.address, "Feedback text")).to.be.revertedWith("Company is not a member");
        });

        it('should not allow providing feedback to a non-verified company', async function () {
            await expect(vcdao.connect(member1).provideFeedback(addrs[0].address, "Feedback text")).to.be.revertedWith("Company is not verified");
        });
    });

    describe('revokeCompany', function () {
        beforeEach(async () => {
            await vcdao.connect(anchorOfTrust).addCompany(member1.address, "Company1", "Office1", "company1@example.com", "www.company1.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member1.address);
            await vcdao.connect(anchorOfTrust).addMember(member1.address);
        });

        it('should allow the anchor of trust to revoke a company', async function () {
            await expect(vcdao.connect(anchorOfTrust).revokeCompany(member1.address))
                .to.emit(vcdao, 'CompanyRevoked')
                .withArgs(member1.address);
            expect(await vcdao.companies(member1.address)).to.have.property('status', 0); // 0 corresponds to Status.Unverified
        });

        it('should not allow non-anchor of trust to revoke a company', async function () {
            await expect(vcdao.connect(member1).revokeCompany(member1.address)).to.be.revertedWith("Only the anchor of trust can perform this action");
        });

        it('should not allow to revoke a non-verified company', async function () {
            await expect(vcdao.connect(anchorOfTrust).revokeCompany(addrs[0].address)).to.be.revertedWith("Company is not verified");
        });
    });
});
