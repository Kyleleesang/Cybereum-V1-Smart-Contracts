const hre = require("hardhat");

async function main() {
  const MilestoneTracker = await hre.ethers.getContractFactory("MilestoneTracker");
  const milestoneTracker = await MilestoneTracker.deploy();
  await milestoneTracker.deployed();

  console.log(`MilestoneTracker deployed to ${milestoneTracker.address}`);
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error);
        process.exit(1);
    });
