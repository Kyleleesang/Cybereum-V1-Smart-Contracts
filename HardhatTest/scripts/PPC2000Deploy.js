const hre = require("hardhat");

async function main() {

  //test accounts for local network
  const [deployer, contractor1, contractor2, architect] = await hre.ethers.getSigners();
  console.log(`Deploying contracts with the account: ${deployer.address}`);

  const PPC2000DAO = await hre.ethers.getContractFactory("PPC2000");
  const PPC = await PPC2000DAO.deploy("0xcA99615B94A24c4e1D1197162D9a8244428B2771", "0x3a693646BF4910a24e8CAcDACB297AAc2013393f", 
    "0xcA99615B94A24c4e1D1197162D9a8244428B2771", "0xcA99615B94A24c4e1D1197162D9a8244428B2771", 5);
  await PPC.deployed();

  console.log(`PPC2000 deployed to ${PPC.address}`);
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error);
        process.exit(1);
    });
