const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VerifySignature", function() {
    let verifySignature;
    let owner;
    let addr1;

    beforeEach(async function() {
        const VerifySignature = await ethers.getContractFactory("VerifySignature");
        verifySignature = await VerifySignature.deploy();
        await verifySignature.deployed();
        [owner, addr1] = await ethers.getSigners();
    });

    it("Should return correct message hash", async function() {
        const messageHash = await verifySignature.getMessageHash(
            addr1.address,
            123,
            "coffee and donuts",
            1
        );
        const manualHash = ethers.utils.keccak256(
            ethers.utils.solidityPack(
                ['address', 'uint256', 'string', 'uint256'],
                [addr1.address, 123, "coffee and donuts", 1]
            )
        );
        expect(messageHash).to.equal(manualHash);
    });


    it("Should verify the signature correctly", async function() {
        const messageHash = await verifySignature.getMessageHash(
            addr1.address,
            123,
            "coffee and donuts",
            1
        );

        const signature = await owner.signMessage(ethers.utils.arrayify(messageHash));

        const isVerified = await verifySignature.verify(
            owner.address,
            addr1.address,
            123,
            "coffee and donuts",
            1,
            signature
        );
        expect(isVerified).to.equal(true);
    });

    it("Should not verify the wrong signature", async function() {
        const message = ethers.utils.defaultAbiCoder.encode(
            ['address', 'uint256', 'string', 'uint256'],
            [addr1.address, 123, "coffee and donuts", 1]
        );
        const messageHash = ethers.utils.keccak256(message);
        const ethSignedMessageHash = ethers.utils.id(`\x19Ethereum Signed Message:\n32${messageHash.slice(2)}`);
        const signature = await owner.signMessage(ethers.utils.arrayify(ethSignedMessageHash));
        expect(await verifySignature.verify(
            addr1.address,
            addr1.address,
            123,
            "coffee and donuts",
            1,
            signature
        )).to.equal(false);
    });
});