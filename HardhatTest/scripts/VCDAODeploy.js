const hre = require("hardhat");

async function main() {
  const VCDAO = await hre.ethers.getContractFactory("VCDAO");
  const dao = await VCDAO.deploy();
  await dao.deployed();

  console.log(`VCDAO deployed to ${dao.address}`);
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error);
        process.exit(1);
    });
