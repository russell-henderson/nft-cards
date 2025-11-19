import { MerkleTree } from "merkletreejs";
import keccak256 from "keccak256";
import fs from "fs";

/**
 * Generate merkle tree and proofs for allowlist
 * Usage: npx ts-node scripts/generate-merkle-proof.ts
 */

interface AllowlistEntry {
  address: string;
  limit: number;
}

function generateMerkleTree(allowlist: string[]): MerkleTree {
  const leaves = allowlist.map((addr) => keccak256(addr));
  return new MerkleTree(leaves, keccak256, { sortPairs: true });
}

function generateProofs(
  allowlist: string[],
  merkleTree: MerkleTree
): Record<string, string[]> {
  const proofs: Record<string, string[]> = {};

  for (const address of allowlist) {
    const leaf = keccak256(address);
    const proof = merkleTree.getHexProof(leaf);
    proofs[address] = proof;
  }

  return proofs;
}

async function main() {
  // Load allowlist from file or define here
  // Format: array of addresses
  const allowlist: string[] = [
    // Add allowlist addresses here
    // "0x1234...",
    // "0x5678...",
  ];

  if (allowlist.length === 0) {
    console.log("No addresses in allowlist. Please add addresses to the script.");
    return;
  }

  console.log(`Generating merkle tree for ${allowlist.length} addresses...`);

  const merkleTree = generateMerkleTree(allowlist);
  const root = merkleTree.getHexRoot();
  const proofs = generateProofs(allowlist, merkleTree);

  const output = {
    root: root,
    totalAddresses: allowlist.length,
    proofs: proofs,
  };

  // Save to file
  fs.writeFileSync(
    "allowlist.json",
    JSON.stringify(output, null, 2)
  );

  console.log("\nMerkle Root:", root);
  console.log("\nProofs generated and saved to allowlist.json");
  console.log("\nTo set the merkle root on the contract:");
  console.log(`npx hardhat run scripts/set-merkle-root.ts --network <network>`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

