const hre = require("hardhat");

async function main() {
  console.log("Attempting to deploy  FiatMilestoneTracker contract");
  const FiatMilestoneTracker = await hre.ethers.getContractFactory("FiatMilestoneTracker");
  const fiatMilestoneTracker = await FiatMilestoneTracker.deploy();
  await fiatMilestoneTracker.deployed();

  console.log(`FiatMilestoneTracker deployed to ${fiatMilestoneTracker.address}`);
    
}

main()
    .then(() => process.exit(0))
    .catch(error => {
        console.error(error);
        process.exit(1);
    });