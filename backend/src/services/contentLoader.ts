import fs from "fs";
import path from "path";
import { Node } from "../types";

const CONTENT_DIR = process.env.CONTENT_DIR || path.join(process.cwd(), "../content/nodes");

let nodeCache: Map<string, Node> = new Map();
let nodesByTag: Map<string, Node[]> = new Map();

/**
 * Load all node files from content directory
 */
export function loadNodes(): void {
  nodeCache.clear();
  nodesByTag.clear();

  if (!fs.existsSync(CONTENT_DIR)) {
    console.warn(`Content directory not found: ${CONTENT_DIR}`);
    return;
  }

  const files = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith(".json"));

  for (const file of files) {
    try {
      const filePath = path.join(CONTENT_DIR, file);
      const content = fs.readFileSync(filePath, "utf-8");
      const node: Node = JSON.parse(content);

      // Validate node
      if (!node.node_id || !node.type || !node.title || !node.description || !node.choices) {
        console.warn(`Invalid node in ${file}: missing required fields`);
        continue;
      }

      // Store in cache
      nodeCache.set(node.node_id, node);

      // Index by tags
      if (node.encounter_tags) {
        for (const tag of node.encounter_tags) {
          if (!nodesByTag.has(tag)) {
            nodesByTag.set(tag, []);
          }
          nodesByTag.get(tag)!.push(node);
        }
      }
    } catch (error) {
      console.error(`Error loading node from ${file}:`, error);
    }
  }

  console.log(`Loaded ${nodeCache.size} nodes from ${CONTENT_DIR}`);
}

/**
 * Get node by ID
 */
export function getNode(nodeId: string): Node | undefined {
  return nodeCache.get(nodeId);
}

/**
 * Get nodes by tag
 */
export function getNodesByTag(tag: string): Node[] {
  return nodesByTag.get(tag) || [];
}

/**
 * Get all nodes of a specific type
 */
export function getNodesByType(type: Node["type"]): Node[] {
  return Array.from(nodeCache.values()).filter(node => node.type === type);
}

/**
 * Get all nodes
 */
export function getAllNodes(): Node[] {
  return Array.from(nodeCache.values());
}

// Load nodes on module initialization
loadNodes();

