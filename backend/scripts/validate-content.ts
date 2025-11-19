import fs from "fs";
import path from "path";
import { Node } from "../src/types";

const CONTENT_DIR = path.join(process.cwd(), "../content/nodes");

interface ValidationError {
  file: string;
  error: string;
}

const errors: ValidationError[] = [];
const nodeIds = new Set<string>();
const allTags = new Set<string>();

/**
 * Validate a single node file
 */
function validateNode(file: string, node: any): void {
  // Required fields
  if (!node.node_id) {
    errors.push({ file, error: "Missing node_id" });
    return;
  }

  if (nodeIds.has(node.node_id)) {
    errors.push({ file, error: `Duplicate node_id: ${node.node_id}` });
  }
  nodeIds.add(node.node_id);

  if (!node.type) {
    errors.push({ file, error: "Missing type" });
  } else if (!["story", "challenge", "hazard", "puzzle", "social", "boss"].includes(node.type)) {
    errors.push({ file, error: `Invalid type: ${node.type}` });
  }

  if (!node.title) {
    errors.push({ file, error: "Missing title" });
  }

  if (!node.description) {
    errors.push({ file, error: "Missing description" });
  }

  if (!node.encounter_tags || !Array.isArray(node.encounter_tags)) {
    errors.push({ file, error: "Missing or invalid encounter_tags" });
  } else {
    node.encounter_tags.forEach((tag: string) => allTags.add(tag));
  }

  if (!node.choices || !Array.isArray(node.choices)) {
    errors.push({ file, error: "Missing or invalid choices" });
  } else {
    if (node.choices.length < 2 || node.choices.length > 3) {
      errors.push({ file, error: `Invalid number of choices: ${node.choices.length} (must be 2-3)` });
    }

    node.choices.forEach((choice: any, index: number) => {
      if (!choice.choice_id) {
        errors.push({ file, error: `Choice ${index} missing choice_id` });
      }
      if (!choice.label) {
        errors.push({ file, error: `Choice ${index} missing label` });
      }

      // Validate results
      if (choice.results) {
        if (!choice.results.success) {
          errors.push({ file, error: `Choice ${choice.choice_id} missing success result` });
        }
        if (!choice.results.partial_success) {
          errors.push({ file, error: `Choice ${choice.choice_id} missing partial_success result` });
        }
        if (!choice.results.failure) {
          errors.push({ file, error: `Choice ${choice.choice_id} missing failure result` });
        }
      }

      // Validate difficulty hint
      if (choice.hints?.difficulty) {
        const validDifficulties = ["easy", "normal", "hard", "extreme", "unknown"];
        if (!validDifficulties.includes(choice.hints.difficulty)) {
          errors.push({ file, error: `Choice ${choice.choice_id} has invalid difficulty: ${choice.hints.difficulty}` });
        }
      }
    });
  }
}

/**
 * Main validation function
 */
function validateContent(): void {
  console.log(`Validating content in ${CONTENT_DIR}...\n`);

  if (!fs.existsSync(CONTENT_DIR)) {
    console.error(`Content directory not found: ${CONTENT_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(CONTENT_DIR).filter(f => f.endsWith(".json"));

  if (files.length === 0) {
    console.warn("No JSON files found in content directory");
    return;
  }

  for (const file of files) {
    try {
      const filePath = path.join(CONTENT_DIR, file);
      const content = fs.readFileSync(filePath, "utf-8");
      const node = JSON.parse(content);
      validateNode(file, node);
    } catch (error) {
      errors.push({ file, error: `Parse error: ${error instanceof Error ? error.message : String(error)}` });
    }
  }

  // Report results
  if (errors.length === 0) {
    console.log("✓ All content files are valid!");
    console.log(`\nFound ${nodeIds.size} nodes with ${allTags.size} unique tags.`);
  } else {
    console.error(`\n✗ Found ${errors.length} validation error(s):\n`);
    for (const err of errors) {
      console.error(`  ${err.file}: ${err.error}`);
    }
    process.exit(1);
  }
}

// Run validation
validateContent();

