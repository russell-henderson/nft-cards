import { StatCheck } from "../types";

/**
 * Perform stat check resolution
 * Based on GAME_DESIGN.md section 5.2
 */
export function resolveStatCheck(
  statValue: number,
  difficulty: number,
  seed: number
): StatCheck {
  // Generate deterministic roll from seed (1-20)
  const roll = (seed % 20) + 1;
  const resultValue = statValue + roll;
  const passed = resultValue >= difficulty;

  return {
    stat: "focus", // This will be set by caller
    value: statValue,
    difficulty,
    passed,
  };
}

/**
 * Determine outcome type based on result value and difficulty
 */
export function determineOutcome(
  resultValue: number,
  difficulty: number
): "success" | "partial_success" | "failure" {
  if (resultValue >= difficulty) {
    return "success";
  } else if (resultValue >= difficulty - 3) {
    return "partial_success";
  } else {
    return "failure";
  }
}

/**
 * Get difficulty value for a difficulty label
 */
export function getDifficultyValue(
  difficulty: "easy" | "normal" | "hard" | "extreme"
): number {
  switch (difficulty) {
    case "easy":
      return 8;
    case "normal":
      return 12;
    case "hard":
      return 16;
    case "extreme":
      return 20;
    default:
      return 12; // Default to normal
  }
}

