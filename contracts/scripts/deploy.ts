import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Configuration - adjust these values as needed
  const MINT_PRICE = ethers.parseEther("0.01"); // 0.01 ETH
  const MAX_PER_WALLET = 5;
  const MAX_PER_TRANSACTION = 3;
  const BASE_URI = process.env.BASE_URI || "https://api.neonarchivists.xyz/metadata/";

  const NeonArchivists = await ethers.getContractFactory("NeonArchivists");
  const contract = await NeonArchivists.deploy(
    MINT_PRICE,
    MAX_PER_WALLET,
    MAX_PER_TRANSACTION,
    BASE_URI
  );

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("NeonArchivists deployed to:", address);
  console.log("Max Supply:", await contract.MAX_SUPPLY());
  console.log("Mint Price:", (await contract.mintPrice()).toString());
  console.log("Base URI:", await contract.tokenURI(1));

  // Wait for a few block confirmations before verifying
  console.log("\nWaiting for block confirmations...");
  await contract.deploymentTransaction()?.wait(5);

  console.log("\nDeployment complete!");
  console.log("To verify the contract, run:");
  console.log(`npx hardhat verify --network ${network.name} ${address} ${MINT_PRICE} ${MAX_PER_WALLET} ${MAX_PER_TRANSACTION} "${BASE_URI}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

