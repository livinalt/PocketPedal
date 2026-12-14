import { ethers } from "hardhat";

async function main() {
  const signers = await ethers.getSigners();
  if (signers.length === 0) {
    throw new Error("Set DEPLOYER_PRIVATE_KEY before deploying to Sepolia.");
  }

  const [deployer] = signers;
  const verifierAddress = process.env.RACE_VERIFIER_ADDRESS;
  if (!verifierAddress || !ethers.isAddress(verifierAddress) || verifierAddress === ethers.ZeroAddress) {
    throw new Error("Set RACE_VERIFIER_ADDRESS to the trusted race-verifier wallet before deployment.");
  }

  const network = await ethers.provider.getNetwork();
  if (network.chainId !== 11155111n) {
    throw new Error(`Refusing deployment on chain ${network.chainId}. Expected Sepolia (11155111).`);
  }

  const factory = await ethers.getContractFactory("PocketPedalDuel", deployer);
  const contract = await factory.deploy(verifierAddress);
  await contract.waitForDeployment();

  console.log("Network: Sepolia (11155111)");
  console.log("Deployer:", deployer.address);
  console.log("Race verifier:", verifierAddress);
  console.log("PocketPedalDuel:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
