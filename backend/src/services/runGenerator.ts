import { Node, ArchivistStats, ArchivistTraits } from "../types";
import { getNode, getNodesByTag, getNodesByType, getAllNodes } from "./contentLoader";

/**
 * Generate a run sequence of nodes
 * Based on GAME_DESIGN.md section 4
 */
export function generateRun(
  traits: ArchivistTraits,
  stats: ArchivistStats,
  seed: string,
  difficulty: "easy" | "normal" | "hard" = "normal"
): Node[] {
  const nodes: Node[] = [];
  const usedNodeIds = new Set<string>();

  // First node is always story type
  const introNodes = getNodesByType("story").filter(n => 
    n.encounter_tags.includes("intro") || n.encounter_tags.includes("low-risk")
  );
  if (introNodes.length > 0) {
    const intro = selectRandomNode(introNodes, seed + "intro", usedNodeIds);
    if (intro) {
      nodes.push(intro);
      usedNodeIds.add(intro.node_id);
    }
  }

  // Generate 3-6 core encounters
  const coreCount = 3 + (parseInt(seed.slice(0, 2), 16) % 4); // 3-6 nodes
  const nodeTypes: Node["type"][] = ["challenge", "hazard", "puzzle", "social"];

  for (let i = 0; i < coreCount; i++) {
    // Select node type based on traits and seed
    const typeSeed = seed + `core${i}`;
    const nodeType = selectNodeType(nodeTypes, traits, typeSeed);
    
    let candidates = getNodesByType(nodeType);
    
    // Filter by difficulty and traits
    candidates = filterNodesByTraits(candidates, traits, stats);
    
    // Remove used nodes
    candidates = candidates.filter(n => !usedNodeIds.has(n.node_id));
    
    if (candidates.length === 0) {
      // Fallback to any available node
      candidates = getAllNodes().filter(n => 
        !usedNodeIds.has(n.node_id) && n.type !== "boss" && n.type !== "story"
      );
    }
    
    const selected = selectRandomNode(candidates, typeSeed, usedNodeIds);
    if (selected) {
      nodes.push(selected);
      usedNodeIds.add(selected.node_id);
    }
  }

  // Final boss node
  const bossNodes = getNodesByType("boss");
  if (bossNodes.length > 0) {
    const boss = selectRandomNode(bossNodes, seed + "boss", usedNodeIds);
    if (boss) {
      nodes.push(boss);
    }
  }

  return nodes;
}

function selectNodeType(
  types: Node["type"][],
  traits: ArchivistTraits,
  seed: string
): Node["type"] {
  // Weight selection based on traits
  // Glitchweavers get more glitch/hazard nodes
  if (traits.order === "Glitchweavers") {
    const glitchTypes = ["hazard", "challenge"];
    return selectRandom(glitchTypes, seed);
  }
  
  // Default random selection
  return selectRandom(types, seed);
}

function filterNodesByTraits(
  nodes: Node[],
  traits: ArchivistTraits,
  stats: ArchivistStats
): Node[] {
  // Filter nodes that match trait preferences
  // For now, return all nodes (can be enhanced later)
  return nodes;
}

function selectRandomNode(
  nodes: Node[],
  seed: string,
  usedNodeIds: Set<string>
): Node | undefined {
  const available = nodes.filter(n => !usedNodeIds.has(n.node_id));
  if (available.length === 0) return undefined;
  
  // Use seed for deterministic selection
  const index = parseInt(seed.slice(0, 8), 16) % available.length;
  return available[index];
}

function selectRandom<T>(items: T[], seed: string): T {
  const index = parseInt(seed.slice(0, 8), 16) % items.length;
  return items[index];
}

