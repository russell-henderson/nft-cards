/**
 * Calculate XP for a completed run
 * Based on GAME_DESIGN.md section 6.1
 */
export function calculateXP(
  nodesVisited: number,
  outcome: "success" | "partial_success" | "failure",
  highRiskNodesSucceeded: number = 0,
  difficulty: "easy" | "normal" | "hard" = "normal"
): number {
  const baseXp = 10 * nodesVisited;
  
  let successBonus = 0;
  if (outcome === "success") {
    successBonus = 20;
  } else if (outcome === "partial_success") {
    successBonus = 10;
  }
  
  const riskBonus = 5 * highRiskNodesSucceeded;
  
  let difficultyMultiplier = 1.0;
  if (difficulty === "easy") {
    difficultyMultiplier = 0.75;
  } else if (difficulty === "hard") {
    difficultyMultiplier = 1.25;
  }
  
  const totalXp = Math.round(
    (baseXp + successBonus + riskBonus) * difficultyMultiplier
  );
  
  return totalXp;
}

/**
 * Get level from XP
 * Based on GAME_DESIGN.md section 6.2
 */
export function getLevelFromXP(xp: number): number {
  const levelThresholds = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
  
  for (let i = levelThresholds.length - 1; i >= 0; i--) {
    if (xp >= levelThresholds[i]) {
      return i + 1;
    }
  }
  
  return 1;
}

/**
 * Get XP required for next level
 */
export function getXPForNextLevel(currentLevel: number): number {
  const levelThresholds = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
  
  if (currentLevel >= 10) {
    return 0; // Max level
  }
  
  return levelThresholds[currentLevel];
}

