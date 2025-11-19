import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Cleanup expired runs
 * Marks runs as abandoned if they've expired
 */
export async function cleanupExpiredRuns(): Promise<number> {
  const now = new Date();
  
  const result = await prisma.run.updateMany({
    where: {
      state: "in_progress",
      expiresAt: {
        lte: now,
      },
    },
    data: {
      state: "abandoned",
    },
  });

  return result.count;
}

/**
 * Start periodic cleanup job
 * Runs every 5 minutes
 */
export function startCleanupJob(): void {
  setInterval(async () => {
    try {
      const count = await cleanupExpiredRuns();
      if (count > 0) {
        console.log(`Cleaned up ${count} expired runs`);
      }
    } catch (error) {
      console.error("Error in run cleanup job:", error);
    }
  }, 5 * 60 * 1000); // 5 minutes
}

