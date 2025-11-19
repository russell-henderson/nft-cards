import { ethers } from "hardhat";
import fs from "fs";

async function main() {
  const [deployer] = await ethers.getSigners();
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error("CONTRACT_ADDRESS environment variable not set");
  }

  // Load merkle root from allowlist.json
  const allowlistData = JSON.parse(
    fs.readFileSync("allowlist.json", "utf-8")
  );
  const merkleRoot = allowlistData.root;

  const contract = await ethers.getContractAt(
    "NeonArchivists",
    contractAddress
  );

  console.log("Setting merkle root:", merkleRoot);
  const tx = await contract.setMerkleRoot(merkleRoot);
  await tx.wait();

  console.log("Merkle root set successfully!");
  console.log("Transaction hash:", tx.hash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

