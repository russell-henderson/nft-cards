import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest, authenticateToken } from "../middleware/auth";
import { verifyOwnership } from "../utils/ownership";
import { ethers } from "ethers";
import { calculateStats } from "../utils/stats";

const router = Router();
const prisma = new PrismaClient();

// Get Base provider
const getProvider = () => {
  const rpcUrl = process.env.BASE_RPC_URL || process.env.BASE_SEPOLIA_RPC_URL;
  if (!rpcUrl) {
    throw new Error("Base RPC URL not configured");
  }
  return new ethers.JsonRpcProvider(rpcUrl);
};

/**
 * GET /profile
 * Get player profile with archivists, runs, and items
 */
router.get("/profile", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const walletAddress = req.walletAddress!;

    // Get or create player
    const player = await prisma.player.upsert({
      where: { walletAddress },
      update: { lastSeenAt: new Date() },
      create: {
        walletAddress,
        lastSeenAt: new Date(),
      },
    });

    // Get archivist profiles
    const archivistProfiles = await prisma.archivistProfile.findMany({
      where: { walletAddress },
      orderBy: { updatedAt: "desc" },
    });

    // Get recent runs
    const recentRuns = await prisma.run.findMany({
      where: { walletAddress },
      orderBy: { startedAt: "desc" },
      take: 10,
    });

    // Get items
    const items = await prisma.item.findMany({
      where: { walletAddress },
    });

    // Format archivists with stats (would need to fetch traits from metadata/IPFS)
    const archivists = await Promise.all(
      archivistProfiles.map(async (profile) => {
        // TODO: Fetch traits from metadata/IPFS
        // For now, return basic profile data
        return {
          token_id: profile.tokenId,
          level: profile.level,
          xp: profile.xp,
          last_run_at: recentRuns.find(r => r.tokenId === profile.tokenId)?.startedAt,
          runs_played: await prisma.run.count({
            where: { walletAddress, tokenId: profile.tokenId },
          }),
        };
      })
    );

    res.json({
      player: {
        address: player.walletAddress,
        created_at: player.createdAt.toISOString(),
        last_seen_at: player.lastSeenAt.toISOString(),
        account_level: player.accountLevel,
        account_xp: player.accountXp,
      },
      archivists,
      recent_runs: recentRuns.map(run => ({
        run_id: run.id,
        token_id: run.tokenId,
        outcome: run.outcome,
        score: run.score,
        duration_seconds: run.durationSeconds,
        started_at: run.startedAt.toISOString(),
        ended_at: run.endedAt?.toISOString(),
      })),
      items: items.map(item => ({
        item_id: item.id,
        item_type: item.itemType,
        name: item.name,
        quantity: item.quantity,
        rarity: item.rarity,
      })),
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch profile",
      },
    });
  }
});

/**
 * GET /archivists/:tokenId
 * Get detailed Archivist information
 */
router.get("/archivists/:tokenId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const walletAddress = req.walletAddress!;
    const tokenId = req.params.tokenId;

    // Verify ownership
    const contractAddress = process.env.NEON_ARCHIVISTS_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Contract address not configured",
        },
      });
    }

    const provider = getProvider();
    const ownsToken = await verifyOwnership(
      provider,
      contractAddress,
      tokenId,
      walletAddress
    );

    if (!ownsToken) {
      return res.status(403).json({
        error: {
          code: "OWNERSHIP_CHECK_FAILED",
          message: "You do not own this Archivist",
        },
      });
    }

    // Get or create profile
    const profile = await prisma.archivistProfile.upsert({
      where: {
        walletAddress_tokenId: {
          walletAddress,
          tokenId,
        },
      },
      update: {},
      create: {
        walletAddress,
        tokenId,
        level: 1,
        xp: 0,
      },
    });

    // TODO: Fetch traits from metadata/IPFS
    // For now, return basic data
    const stats = {
      focus: 10,
      resolve: 10,
      glitch_control: 10,
      link_capacity: 2,
    };

    // Get equipped items
    const equippedItems = await prisma.item.findMany({
      where: {
        walletAddress,
        equippedOn: tokenId,
      },
    });

    // Get recent runs for this archivist
    const recentRuns = await prisma.run.findMany({
      where: {
        walletAddress,
        tokenId,
      },
      orderBy: { startedAt: "desc" },
      take: 10,
    });

    res.json({
      token_id: tokenId,
      owner_address: walletAddress,
      level: profile.level,
      xp: profile.xp,
      stats,
      equipped_items: equippedItems.map(item => ({
        item_id: item.id,
        slot: item.slot,
        item_type: item.itemType,
        name: item.name,
        rarity: item.rarity,
      })),
      recent_runs: recentRuns.map(run => ({
        run_id: run.id,
        outcome: run.outcome,
        score: run.score,
        ended_at: run.endedAt?.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Archivist fetch error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch Archivist",
      },
    });
  }
});

export default router;

