import { PrismaClient } from "@prisma/client";
import { Node } from "../types";

const prisma = new PrismaClient();

export interface ItemDrop {
  item_type: string;
  name: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  quantity: number;
  metadata?: Record<string, any>;
}

/**
 * Generate items based on run outcome and node tags
 * Based on GAME_DESIGN.md section 7
 */
export function generateItems(
  runOutcome: "success" | "partial_success" | "failure",
  score: number,
  nodesVisited: number,
  nodeTags: string[],
  seed: string
): ItemDrop[] {
  const items: ItemDrop[] = [];

  // Base drop chance based on outcome
  let dropChance = 0;
  if (runOutcome === "success") {
    dropChance = 0.7; // 70% chance
  } else if (runOutcome === "partial_success") {
    dropChance = 0.4; // 40% chance
  } else {
    dropChance = 0.1; // 10% chance on failure
  }

  // Use seed for deterministic randomness
  const roll = (parseInt(seed.slice(0, 8), 16) % 100) / 100;

  if (roll < dropChance) {
    // Determine rarity based on score and outcome
    let rarity: ItemDrop["rarity"] = "common";
    const scoreRoll = (parseInt(seed.slice(8, 16), 16) % 100) / 100;

    if (scoreRoll < 0.05 && runOutcome === "success") {
      rarity = "legendary";
    } else if (scoreRoll < 0.15 && runOutcome === "success") {
      rarity = "epic";
    } else if (scoreRoll < 0.35) {
      rarity = "rare";
    } else if (scoreRoll < 0.65) {
      rarity = "uncommon";
    }

    // Generate item based on node tags
    const itemType = selectItemType(nodeTags, seed);
    const itemName = generateItemName(itemType, rarity);

    items.push({
      item_type: itemType,
      name: itemName,
      rarity,
      quantity: 1,
      metadata: {
        source: "run_completion",
        score,
        nodes_visited: nodesVisited,
      },
    });
  }

  return items;
}

function selectItemType(nodeTags: string[], seed: string): string {
  // Map tags to item types
  const tagToItemType: Record<string, string> = {
    glitch: "glitch-stabilizer",
    memory: "memory-fragment",
    puzzle: "data-key",
    social: "echo-lens-upgrade",
    hazard: "null-blade-upgrade",
    boss: "shard-core",
  };

  // Find matching tag
  for (const tag of nodeTags) {
    if (tagToItemType[tag]) {
      return tagToItemType[tag];
    }
  }

  // Default item type
  return "data-fragment";
}

function generateItemName(itemType: string, rarity: ItemDrop["rarity"]): string {
  const rarityPrefix: Record<ItemDrop["rarity"], string> = {
    common: "",
    uncommon: "Stable",
    rare: "Calibrated",
    epic: "Enhanced",
    legendary: "Masterwork",
  };

  const typeNames: Record<string, string> = {
    "data-fragment": "Fragment",
    "glitch-stabilizer": "Stabilizer",
    "memory-fragment": "Memory Fragment",
    "data-key": "Data Key",
    "echo-lens-upgrade": "Echo Lens",
    "null-blade-upgrade": "Null Blade",
    "shard-core": "Shard Core",
  };

  const prefix = rarityPrefix[rarity];
  const baseName = typeNames[itemType] || "Item";

  return prefix ? `${prefix} ${baseName}` : baseName;
}

/**
 * Award items to a player
 */
export async function awardItems(
  walletAddress: string,
  items: ItemDrop[]
): Promise<void> {
  for (const item of items) {
    await prisma.item.create({
      data: {
        walletAddress,
        itemType: item.item_type,
        name: item.name,
        rarity: item.rarity,
        quantity: item.quantity,
        metadataJson: JSON.stringify(item.metadata || {}),
      },
    });
  }
}

