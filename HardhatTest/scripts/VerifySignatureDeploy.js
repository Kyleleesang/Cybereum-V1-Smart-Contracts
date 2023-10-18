const hre = require("hardhat");

async function main() {
  const VerifySignature = await hre.ethers.getContractFactory("VerifySignature");
  const Signature = await VerifySignature.deploy();
  await Signature.deployed();

  console.log(`Verify Signatures contract deployed to ${Signature.address}`);
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error);
        process.exit(1);
    });
