const { expect } = require('chai');
const { ethers } = require('hardhat');
const VCDAO = artifacts.require('VCDAO');

contract('VCDAO', (accounts) => {
  beforeEach(async function () {
    this.vcdao = await VCDAO.new({ from: accounts[0] });
    // You can replace accounts[0] with your specific addresses if you want.
  });

describe('VCDAO', function () {
    let VCDAO;
    let vcdao;
    let owner;
    let memberAddressSigner, companyAddressSigner, anchorOfTrust;
    
    // [!!!] Add companies and make them verified and members for the test cases
    // let member1 = new ethers.Wallet.createRandom();
    // let member2 = new ethers.Wallet.createRandom();

    // [!!!] Additional members 
    let newMember = new ethers.Wallet.createRandom();
    let newCompany = new ethers.Wallet.createRandom();
    const memberAddress = newMember.address;
    const companyAddress = newCompany.address;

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

    describe('addCompany', function() {
        // Connect directly to signer (anchorOfTrust in this case)
        it('should allow the anchor of trust to add a company', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            const company = await vcdao.companies(companyAddress);
            expect(company.name).to.equal('Test Company');
        });
      });

      describe("addMember", function () {
        it("should add a member and emit MemberAdded event", async function () {
          const name = "Company 1";
          const registeredOffice = "Registered Office 1";
          const email = "company1@example.com";
          const website = "http://www.company1.com";
      
          await vcdao.connect(anchorOfTrust).addCompany(companyAddress, name, registeredOffice, email, website);
          await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress); // Verify the company
      
          const memberAddedTx = await vcdao.connect(anchorOfTrust).addMember(companyAddress);
          const memberAddedEvent = await memberAddedTx.wait().then((receipt) =>
            receipt.events.find((event) => event.event === "MemberAdded")
          );
      
          expect(memberAddedEvent).to.exist;
          expect(memberAddedEvent.args.memberAddress).to.equal(companyAddress);
        });    
      });

    describe("removeMember", function () {
        it("should allow the anchor of trust to remove a member", async function () {
          // Add and verify the company first before adding a member, then removing it
          const tempMemberAddress = memberAddress;
          await vcdao.connect(anchorOfTrust).addCompany(tempMemberAddress, "Company 1", "Registered Office 1", "company1@example.com", "http://www.company1.com");
          await vcdao.connect(anchorOfTrust).verifyCompany(tempMemberAddress);
          await vcdao.connect(anchorOfTrust).addMember(tempMemberAddress);
      
          // Remove the member that belongs to the verified company
          await vcdao.connect(anchorOfTrust).removeMember(tempMemberAddress);
          const company = await vcdao.companies(tempMemberAddress);
          expect(company.status.toString()).to.equal("1");
        });
      });
//----------------------------------------------------------------------
    describe('raiseDispute', function() {
        it('should allow a member to raise a dispute against a verified company', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(member1.address, "Company1", "Office1", "company1@example.com", "www.company1.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member1.address);
            await vcdao.connect(anchorOfTrust).addMember(member1.address);
            await vcdao.connect(anchorOfTrust).addCompany(member2.address, "Company2", "Office2", "company2@example.com", "www.company2.com");
            await vcdao.connect(anchorOfTrust).verifyCompany(member2.address);
            await vcdao.connect(anchorOfTrust).addMember(member2.address);

            const isCompany2Verified = await vcdao.isCompanyVerified(member2.address);
            assert.isTrue(isCompany2Verified, 'Company2 should be verified');

            const tx = await vcdao.connect(member1).raiseDispute(member2.address, 'Test Dispute');
            expect(tx, 'DisputeRaised');
        });
    });

    
    describe('resolveDispute', function() {
        before(async () => {
            [anchorOfTrust, memberAddressSigner, companyAddressSigner] = await ethers.getSigners();
        });
    
        it('should allow the anchor of trust to resolve a dispute', async function () {
            await vcdao.connect(anchorOfTrust).addMember(memberAddressSigner.address);
            await vcdao.connect(anchorOfTrust).addCompany(companyAddressSigner.address, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddressSigner.address); // Verify the company
            await vcdao.connect(memberAddressSigner).raiseDispute(companyAddressSigner.address, 'Test Dispute');
            const tx = await vcdao.connect(anchorOfTrust).resolveDispute(memberAddressSigner.address, companyAddressSigner.address, true);
            expect(tx, 'DisputeResolved');
        });
    });
    
    describe('sendEmailVerification', function() {
        it('should allow the anchor of trust to send email verification', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            
            // Verify the company before sending the email verification
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            
            let tx = await vcdao.connect(anchorOfTrust).sendEmailVerification(companyAddress);
            let receipt = await tx.wait();
    
            // Find the EmailVerificationSent event in the transaction receipt
            const event = receipt.events?.find(e => e.event === 'EmailVerificationSent');
    
            // Assert that the event is found and it has the correct company address
            expect(event).to.not.be.undefined;
            expect(event.args[0]).to.equal(companyAddress);
        });
    });
    
    describe('confirmEmailVerification', function() {
        it('should allow the anchor of trust to confirm email verification', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            
            // Verify the company before confirming the email verification
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            
            let tx = await vcdao.connect(anchorOfTrust).confirmEmailVerification(companyAddress);
            let receipt = await tx.wait();
    
            // Find the EmailVerified event in the transaction receipt
            const event = receipt.events?.find(e => e.event === 'EmailVerified');
    
            // Assert that the event is found and it has the correct company address
            expect(event).to.not.be.undefined;
            expect(event.args[0]).to.equal(companyAddress);
        });
    });
    
    describe('sendWebsiteVerification', function() {
        it('should allow the anchor of trust to send website verification', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            const tx = await vcdao.connect(anchorOfTrust).sendWebsiteVerification(companyAddress);
            expect(tx, 'WebsiteVerificationSent');
        });
    });
    
    describe('confirmWebsiteVerification', function() {
        it('should allow the anchor of trust to confirm website verification', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            const tx = await vcdao.connect(anchorOfTrust).confirmWebsiteVerification(companyAddress);
            expect(tx, 'WebsiteVerified');
        });
    });  

    describe('addCredential', function() {
        it('should allow the anchor of trust to add a credential', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            await vcdao.connect(anchorOfTrust).addCredential(companyAddress, 'Test Credential');
            const credential = await vcdao.connect(anchorOfTrust).getCredential(companyAddress, 0);
            expect(credential).to.equal('Test Credential');
        });
    });
    
    describe('removeCredential', function() {
        it('should allow the anchor of trust to remove a credential', async function () {
            await vcdao.connect(anchorOfTrust).addCompany(companyAddress, 'Test Company', 'Test Address', 'test@example.com', 'www.test.com');
            await vcdao.connect(anchorOfTrust).verifyCompany(companyAddress);
            await vcdao.connect(anchorOfTrust).addCredential(companyAddress, 'Test Credential');
            await vcdao.connect(anchorOfTrust).removeCredential(companyAddress, 0);
            const credential = await vcdao.connect(anchorOfTrust).getCredential(companyAddress, 0);
            expect(credential).to.equal('');
        });
    });

    describe('verifyCompany', function() {
        it('should allow the anchor of trust to verify a company', async function () {
            // Add company
            await vcdao.connect(anchorOfTrust).addCompany(member1.address, "Company1", "Office1", "company1@example.com", "www.company1.com");

            // Verify the company and wait for the transaction to be mined
            let tx = await vcdao.connect(anchorOfTrust).verifyCompany(member1.address);
            let receipt = await tx.wait();

            // Find the CompanyVerified event in the transaction receipt
            const event = receipt.events?.find(e => e.event === 'CompanyVerified');

            // Make sure the event is found, and that it has the correct company address
            expect(event).to.not.be.undefined;
            expect(event.args[0]).to.equal(member1.address);
        });
    });

    describe('pause', function() {
        it('should allow the owner to pause the contract', async function () {
            await vcdao.connect(owner).pause();
            const paused = await vcdao.paused();
            expect(paused).to.equal(true);
        });
    });

    describe('unpause', function() {
        it('should allow the owner to unpause the contract', async function () {
            await vcdao.connect(owner).pause();
            await vcdao.connect(owner).unpause();
            const paused = await vcdao.paused();
            expect(paused).to.equal(false);
        });
    });
});

});