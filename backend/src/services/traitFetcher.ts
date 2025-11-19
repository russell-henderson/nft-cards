import { ethers } from "ethers";
import { ArchivistTraits } from "../types";

// Cache for traits to avoid repeated IPFS fetches
const traitCache = new Map<string, { traits: ArchivistTraits; timestamp: number }>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Fetch Archivist metadata from IPFS/Arweave
 * Based on tokenURI from contract
 */
export async function fetchTraitsFromMetadata(
  provider: ethers.Provider,
  contractAddress: string,
  tokenId: string
): Promise<ArchivistTraits> {
  // Check cache first
  const cacheKey = `${contractAddress}:${tokenId}`;
  const cached = traitCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.traits;
  }

  try {
    // Get tokenURI from contract
    const abi = [
      "function tokenURI(uint256 tokenId) view returns (string)",
    ];
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const tokenURI = await contract.tokenURI(tokenId);

    // Parse IPFS/Arweave URL
    let metadataUrl = tokenURI;
    if (tokenURI.startsWith("ipfs://")) {
      const ipfsHash = tokenURI.replace("ipfs://", "");
      metadataUrl = `https://ipfs.io/ipfs/${ipfsHash}`;
    } else if (tokenURI.startsWith("ar://")) {
      const arweaveHash = tokenURI.replace("ar://", "");
      metadataUrl = `https://arweave.net/${arweaveHash}`;
    }

    // Fetch metadata
    const response = await fetch(metadataUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch metadata: ${response.statusText}`);
    }

    const metadata = await response.json();

    // Extract traits from metadata
    const traits = extractTraitsFromMetadata(metadata);

    // Cache the result
    traitCache.set(cacheKey, {
      traits,
      timestamp: Date.now(),
    });

    return traits;
  } catch (error) {
    console.error(`Error fetching traits for token ${tokenId}:`, error);
    
    // Return default traits on error
    return {
      order: "Prism Keepers",
      role: "Indexer",
      origin_layer: "Layer 0: Prime Archive",
      primary_artifact: "Echo Lens",
      glitch_level: "Stable",
      alignment: "Preservation",
    };
  }
}

/**
 * Extract traits from NFT metadata JSON
 */
function extractTraitsFromMetadata(metadata: any): ArchivistTraits {
  const attributes = metadata.attributes || [];
  
  const traitMap: Record<string, string> = {};
  for (const attr of attributes) {
    if (attr.trait_type && attr.value) {
      traitMap[attr.trait_type] = attr.value;
    }
  }

  return {
    order: traitMap["Order"] || "Prism Keepers",
    role: traitMap["Role"] || "Indexer",
    origin_layer: traitMap["Origin Layer"] || "Layer 0: Prime Archive",
    primary_artifact: traitMap["Primary Artifact"] || "Echo Lens",
    glitch_level: traitMap["Glitch Level"] || "Stable",
    alignment: traitMap["Alignment"] || "Preservation",
  };
}

/**
 * Clear trait cache for a specific token
 */
export function clearTraitCache(tokenId?: string): void {
  if (tokenId) {
    for (const key of traitCache.keys()) {
      if (key.endsWith(`:${tokenId}`)) {
        traitCache.delete(key);
      }
    }
  } else {
    traitCache.clear();
  }
}

