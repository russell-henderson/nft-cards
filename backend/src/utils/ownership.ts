import { ethers } from "ethers";
import { NeonArchivists } from "../types/contracts";

const ownershipCache = new Map<string, { owner: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function verifyOwnership(
  provider: ethers.Provider,
  contractAddress: string,
  tokenId: string,
  walletAddress: string
): Promise<boolean> {
  const cacheKey = `${contractAddress}:${tokenId}`;
  const cached = ownershipCache.get(cacheKey);

  // Check cache first
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.owner.toLowerCase() === walletAddress.toLowerCase();
  }

  try {
    // Create contract instance
    const abi = [
      "function ownerOf(uint256 tokenId) view returns (address)",
    ];
    const contract = new ethers.Contract(contractAddress, abi, provider);

    // Check ownership
    const owner = await contract.ownerOf(tokenId);
    const isOwner = owner.toLowerCase() === walletAddress.toLowerCase();

    // Update cache
    ownershipCache.set(cacheKey, {
      owner: owner.toLowerCase(),
      timestamp: Date.now(),
    });

    return isOwner;
  } catch (error) {
    console.error("Ownership verification error:", error);
    return false;
  }
}

export function clearOwnershipCache(tokenId?: string): void {
  if (tokenId) {
    // Clear specific token cache entries
    for (const key of ownershipCache.keys()) {
      if (key.endsWith(`:${tokenId}`)) {
        ownershipCache.delete(key);
      }
    }
  } else {
    // Clear all cache
    ownershipCache.clear();
  }
}

