import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest, authenticateToken } from "../middleware/auth";
import { gameplayRateLimit } from "../middleware/rateLimit";
import { verifyOwnership } from "../utils/ownership";
import { ethers } from "ethers";
import { generateRun } from "../services/runGenerator";
import { resolveStatCheck, determineOutcome, getDifficultyValue } from "../utils/statCheck";
import { calculateXP, getLevelFromXP } from "../utils/xp";
import { calculateStats } from "../utils/stats";
import { getNode } from "../services/contentLoader";
import { generateItems, awardItems } from "../services/itemGenerator";
import { fetchTraitsFromMetadata } from "../services/traitFetcher";
import { logRunStart, logRunComplete, logNodeEncounter, logStatCheck } from "../services/telemetry";
import { Node, NodeResult, StatCheck, ArchivistTraits } from "../types";
import crypto from "crypto";

const router = Router();
const prisma = new PrismaClient();

const getProvider = () => {
  const rpcUrl = process.env.BASE_RPC_URL || process.env.BASE_SEPOLIA_RPC_URL;
  if (!rpcUrl) {
    throw new Error("Base RPC URL not configured");
  }
  return new ethers.JsonRpcProvider(rpcUrl);
};

/**
 * POST /runs/start
 * Start a new run
 */
router.post("/runs/start", authenticateToken, gameplayRateLimit(), async (req: AuthRequest, res: Response) => {
  try {
    const walletAddress = req.walletAddress!;
    const { token_id, difficulty = "normal", mode = "standard" } = req.body;

    if (!token_id) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "token_id is required",
        },
      });
    }

    // Verify ownership (skip for demo mode)
    if (mode !== "demo") {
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
        token_id,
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

      // Check for active run
      const activeRun = await prisma.run.findFirst({
        where: {
          walletAddress,
          tokenId: token_id,
          state: "in_progress",
        },
      });

      if (activeRun) {
        return res.status(409).json({
          error: {
            code: "RUN_ALREADY_ACTIVE",
            message: "An active run already exists for this Archivist",
          },
        });
      }
    }

    // Generate seed
    const seed = crypto.randomBytes(16).toString("hex");

    // Fetch traits from metadata/IPFS
    let traits: ArchivistTraits;
    if (mode !== "demo") {
      const contractAddress = process.env.NEON_ARCHIVISTS_CONTRACT_ADDRESS;
      if (contractAddress) {
        const provider = getProvider();
        try {
          traits = await fetchTraitsFromMetadata(provider, contractAddress, token_id);
        } catch (error) {
          console.error("Error fetching traits, using defaults:", error);
          // Fallback to default traits
          traits = {
            order: "Prism Keepers",
            role: "Indexer",
            origin_layer: "Layer 0: Prime Archive",
            primary_artifact: "Echo Lens",
            glitch_level: "Stable",
            alignment: "Preservation",
          };
        }
      } else {
        // No contract address configured, use defaults
        traits = {
          order: "Prism Keepers",
          role: "Indexer",
          origin_layer: "Layer 0: Prime Archive",
          primary_artifact: "Echo Lens",
          glitch_level: "Stable",
          alignment: "Preservation",
        };
      }
    } else {
      // Demo mode - use fixed traits
      traits = {
        order: "Prism Keepers",
        role: "Indexer",
        origin_layer: "Layer 0: Prime Archive",
        primary_artifact: "Echo Lens",
        glitch_level: "Stable",
        alignment: "Preservation",
      };
    }

    const stats = calculateStats(traits);

    // Generate run nodes
    const runNodes = generateRun(traits, stats, seed, difficulty);
    
    if (runNodes.length === 0) {
      return res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to generate run nodes",
        },
      });
    }

    // Store node sequence as JSON
    const nodeSequence = JSON.stringify(runNodes.map(n => n.node_id));
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Create run record
    const run = await prisma.run.create({
      data: {
        walletAddress,
        tokenId: token_id,
        seed,
        state: "in_progress",
        nodeSequence,
        currentNodeIndex: 0,
        expiresAt,
      },
    });

    // Get or create archivist profile
    if (mode !== "demo") {
      await prisma.archivistProfile.upsert({
        where: {
          walletAddress_tokenId: {
            walletAddress,
            tokenId: token_id,
          },
        },
        update: {},
        create: {
          walletAddress,
          tokenId: token_id,
          level: 1,
          xp: 0,
        },
      });
    }

    // Return first node
    const firstNode = runNodes[0];

    // Log run start telemetry
    logRunStart({
      runId: run.id,
      tokenId: mode !== "demo" ? token_id : undefined,
      mode: mode as "standard" | "demo",
      walletAddress: mode !== "demo" ? walletAddress : undefined,
    });

    res.status(201).json({
      run_id: run.id,
      token_id,
      state: "in_progress",
      created_at: run.startedAt.toISOString(),
      node: firstNode,
    });
  } catch (error) {
    console.error("Start run error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to start run",
      },
    });
  }
});

/**
 * POST /runs/choice
 * Submit a choice and advance the run
 */
router.post("/runs/choice", authenticateToken, gameplayRateLimit(), async (req: AuthRequest, res: Response) => {
  try {
    const walletAddress = req.walletAddress!;
    const { run_id, choice_id } = req.body;

    if (!run_id || !choice_id) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "run_id and choice_id are required",
        },
      });
    }

    // Get run
    const run = await prisma.run.findUnique({
      where: { id: run_id },
    });

    if (!run) {
      return res.status(404).json({
        error: {
          code: "RUN_NOT_FOUND",
          message: "Run not found",
        },
      });
    }

    if (run.walletAddress !== walletAddress) {
      return res.status(403).json({
        error: {
          code: "OWNERSHIP_CHECK_FAILED",
          message: "You do not own this run",
        },
      });
    }

    if (run.state !== "in_progress") {
      return res.status(400).json({
        error: {
          code: "RUN_INVALID_STATE",
          message: "Run is not in progress",
        },
      });
    }

    // Check expiry
    if (run.expiresAt && new Date() > run.expiresAt) {
      await prisma.run.update({
        where: { id: run_id },
        data: { state: "abandoned" },
      });
      return res.status(400).json({
        error: {
          code: "RUN_EXPIRED",
          message: "Run has expired",
        },
      });
    }

    // Load node sequence
    if (!run.nodeSequence) {
      return res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Run node sequence not found",
        },
      });
    }

    const nodeIds: string[] = JSON.parse(run.nodeSequence);
    const currentNodeId = nodeIds[run.currentNodeIndex];

    if (!currentNodeId) {
      return res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Current node not found in sequence",
        },
      });
    }

    // Get current node
    const currentNode = getNode(currentNodeId);
    if (!currentNode) {
      return res.status(500).json({
        error: {
          code: "INTERNAL_ERROR",
          message: "Current node data not found",
        },
      });
    }

    // Validate choice
    const choice = currentNode.choices.find(c => c.choice_id === choice_id);
    if (!choice) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid choice_id for current node",
        },
      });
    }

    // Get archivist profile for stats
    const profile = await prisma.archivistProfile.findUnique({
      where: {
        walletAddress_tokenId: {
          walletAddress,
          tokenId: run.tokenId,
        },
      },
    });

    // Fetch traits from metadata/IPFS
    let traits: ArchivistTraits;
    const contractAddress = process.env.NEON_ARCHIVISTS_CONTRACT_ADDRESS;
    if (contractAddress) {
      const provider = getProvider();
      try {
        traits = await fetchTraitsFromMetadata(provider, contractAddress, run.tokenId);
      } catch (error) {
        console.error("Error fetching traits, using defaults:", error);
        // Fallback to default traits
        traits = {
          order: "Prism Keepers",
          role: "Indexer",
          origin_layer: "Layer 0: Prime Archive",
          primary_artifact: "Echo Lens",
          glitch_level: "Stable",
          alignment: "Preservation",
        };
      }
    } else {
      // No contract address configured, use defaults
      traits = {
        order: "Prism Keepers",
        role: "Indexer",
        origin_layer: "Layer 0: Prime Archive",
        primary_artifact: "Echo Lens",
        glitch_level: "Stable",
        alignment: "Preservation",
      };
    }

    const stats = calculateStats(traits);

    // Resolve stat checks
    const statChecks: StatCheck[] = [];
    let overallResult: "success" | "partial_success" | "failure" = "success";

    if (choice.requires_stats && choice.requires_stats.length > 0) {
      // Generate deterministic seed for this choice
      const choiceSeed = parseInt(
        crypto.createHash("sha256")
          .update(`${run.seed}:${currentNodeId}:${choice_id}`)
          .digest("hex")
          .slice(0, 8),
        16
      );

      for (const statName of choice.requires_stats) {
        const statValue = stats[statName as keyof typeof stats] || 10;
        const difficultyLabel = choice.hints?.difficulty || "normal";
        const difficulty = getDifficultyValue(
          difficultyLabel as "easy" | "normal" | "hard" | "extreme"
        );

        // Use different part of seed for each stat check
        const checkSeed = (choiceSeed + statChecks.length) % 1000000;
        const check = resolveStatCheck(statValue, difficulty, checkSeed);
        check.stat = statName as "focus" | "resolve" | "glitch_control";
        
        const resultValue = statValue + ((checkSeed % 20) + 1);
        const outcome = determineOutcome(resultValue, difficulty);
        
        statChecks.push(check);

        // Log stat check telemetry
        logStatCheck({
          runId: run_id,
          stat: check.stat,
          value: statValue,
          difficulty,
          passed: check.passed,
          roll: resultValue - statValue,
        });

        // Overall result is worst outcome
        if (outcome === "failure") {
          overallResult = "failure";
        } else if (outcome === "partial_success" && overallResult === "success") {
          overallResult = "partial_success";
        }
      }
    }

    // Get narration from choice results
    const narration = choice.results?.[overallResult] || 
      (overallResult === "success" ? "You succeed." :
       overallResult === "partial_success" ? "You partially succeed." :
       "You fail.");

    // Build node result
    const nodeResult: NodeResult = {
      node_id: currentNodeId,
      choice_id,
      result: overallResult,
      stat_checks: statChecks.length > 0 ? statChecks : undefined,
      narration,
    };

    // Log node encounter telemetry
    logNodeEncounter({
      runId: run_id,
      nodeId: currentNodeId,
      nodeType: currentNode.type,
      outcome: overallResult,
      choiceId: choice_id,
    });

    // Update node history
    const nodeHistory = run.nodeHistory 
      ? JSON.parse(run.nodeHistory) 
      : [];
    nodeHistory.push({
      node_id: currentNodeId,
      choice_id,
      result: overallResult,
    });

    // Check if run is complete
    const nextNodeIndex = run.currentNodeIndex + 1;
    const isComplete = nextNodeIndex >= nodeIds.length;

    if (isComplete) {
      // Calculate final run outcome (success if majority of nodes succeeded)
      const successCount = nodeHistory.filter((n: any) => n.result === "success").length;
      const partialCount = nodeHistory.filter((n: any) => n.result === "partial_success").length;
      const totalNodes = nodeHistory.length;

      let finalOutcome: "success" | "partial_success" | "failure";
      if (successCount / totalNodes >= 0.6) {
        finalOutcome = "success";
      } else if ((successCount + partialCount) / totalNodes >= 0.5) {
        finalOutcome = "partial_success";
      } else {
        finalOutcome = "failure";
      }

      // Calculate score
      let score = 0;
      let highRiskNodes = 0;
      for (let i = 0; i < nodeHistory.length; i++) {
        const nodeResult = nodeHistory[i];
        const nodeId = nodeIds[i];
        const node = getNode(nodeId);
        
        if (nodeResult.result === "success") {
          score += 25;
        } else if (nodeResult.result === "partial_success") {
          score += 10;
        }
        
        // Count high risk nodes
        if (node?.encounter_tags.includes("risk-high")) {
          highRiskNodes++;
        }
      }
      
      // Add bonus for perfect run
      if (nodeHistory.every((n: any) => n.result === "success")) {
        score += 50;
      }

      // Calculate XP
      const xpGained = calculateXP(
        totalNodes,
        finalOutcome,
        highRiskNodes,
        "normal" // TODO: Get from run
      );

      // Get archivist profile
      const archivistProfile = await prisma.archivistProfile.findUnique({
        where: {
          walletAddress_tokenId: {
            walletAddress,
            tokenId: run.tokenId,
          },
        },
      });

      if (archivistProfile) {
        const levelBefore = archivistProfile.level;
        const newXP = archivistProfile.xp + xpGained;
        const levelAfter = getLevelFromXP(newXP);

        // Update archivist profile
        await prisma.archivistProfile.update({
          where: {
            walletAddress_tokenId: {
              walletAddress,
              tokenId: run.tokenId,
            },
          },
          data: {
            xp: newXP,
            level: levelAfter,
          },
        });

        // Generate and award items
        const allNodeTags = nodeIds.flatMap(id => {
          const node = getNode(id);
          return node?.encounter_tags || [];
        });
        const items = generateItems(
          finalOutcome,
          score,
          totalNodes,
          allNodeTags,
          run.seed
        );
        await awardItems(walletAddress, items);

        // Calculate duration
        const durationSeconds = Math.floor(
          (Date.now() - run.startedAt.getTime()) / 1000
        );

        // Update run as completed
        await prisma.run.update({
          where: { id: run_id },
          data: {
            state: "completed",
            outcome: finalOutcome,
            score,
            durationSeconds,
            endedAt: new Date(),
            nodeHistory: JSON.stringify(nodeHistory),
            currentNodeIndex: nextNodeIndex,
          },
        });

        // Log run completion telemetry
        logRunComplete({
          runId: run_id,
          outcome: finalOutcome,
          score,
          nodesVisited: totalNodes,
          xpGained: xpGained,
          durationSeconds,
        });

        // Return completion summary
        res.json({
          run_id: run.id,
          state: "completed",
          node_result: nodeResult,
          summary: {
            token_id: run.tokenId,
            outcome: finalOutcome,
            score,
            duration_seconds: durationSeconds,
            nodes_visited: totalNodes,
            rewards: {
              xp_gained: xpGained,
              level_before: levelBefore,
              level_after: levelAfter,
              items_gained: items,
            },
          },
        });
      } else {
        // Demo mode - no profile update
        const durationSeconds = Math.floor(
          (Date.now() - run.startedAt.getTime()) / 1000
        );

        await prisma.run.update({
          where: { id: run_id },
          data: {
            state: "completed",
            outcome: finalOutcome,
            score,
            durationSeconds,
            endedAt: new Date(),
            nodeHistory: JSON.stringify(nodeHistory),
            currentNodeIndex: nextNodeIndex,
          },
        });

        // Log run completion telemetry (demo mode)
        logRunComplete({
          runId: run_id,
          outcome: finalOutcome,
          score,
          nodesVisited: totalNodes,
          xpGained: 0,
          durationSeconds,
        });

        res.json({
          run_id: run.id,
          state: "completed",
          node_result: nodeResult,
          summary: {
            token_id: run.tokenId,
            outcome: finalOutcome,
            score,
            duration_seconds: durationSeconds,
            nodes_visited: totalNodes,
            rewards: {
              xp_gained: 0,
              level_before: 1,
              level_after: 1,
              items_gained: [],
            },
          },
        });
      }
    } else {
      // Run continues - get next node
      const nextNodeId = nodeIds[nextNodeIndex];
      const nextNode = getNode(nextNodeId);

      if (!nextNode) {
        return res.status(500).json({
          error: {
            code: "INTERNAL_ERROR",
            message: "Next node not found",
          },
        });
      }

      // Update run state
      await prisma.run.update({
        where: { id: run_id },
        data: {
          currentNodeIndex: nextNodeIndex,
          nodeHistory: JSON.stringify(nodeHistory),
        },
      });

      // Return node result and next node
      res.json({
        run_id: run.id,
        state: "in_progress",
        node_result: nodeResult,
        next_node: nextNode,
      });
    }
  } catch (error) {
    console.error("Choice submission error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to process choice",
      },
    });
  }
});

/**
 * GET /runs/:runId
 * Get run details
 */
router.get("/runs/:runId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const walletAddress = req.walletAddress!;
    const { runId } = req.params;
    const includeNodes = req.query.include_nodes === "true";

    const run = await prisma.run.findUnique({
      where: { id: runId },
    });

    if (!run) {
      return res.status(404).json({
        error: {
          code: "RUN_NOT_FOUND",
          message: "Run not found",
        },
      });
    }

    if (run.walletAddress !== walletAddress) {
      return res.status(403).json({
        error: {
          code: "OWNERSHIP_CHECK_FAILED",
          message: "You do not own this run",
        },
      });
    }

    const response: any = {
      run_id: run.id,
      token_id: run.tokenId,
      state: run.state,
      created_at: run.startedAt.toISOString(),
      ended_at: run.endedAt?.toISOString(),
    };

    if (run.state === "completed" && run.outcome) {
      const nodeHistory = run.nodeHistory ? JSON.parse(run.nodeHistory) : [];
      const nodeIds = run.nodeSequence ? JSON.parse(run.nodeSequence) : [];
      
      // Get archivist profile to calculate rewards
      const profile = await prisma.archivistProfile.findUnique({
        where: {
          walletAddress_tokenId: {
            walletAddress,
            tokenId: run.tokenId,
          },
        },
      });

      // Calculate XP that was awarded (would need to be stored or recalculated)
      // For now, estimate based on outcome
      const estimatedXP = calculateXP(
        nodeHistory.length,
        run.outcome as "success" | "partial_success" | "failure",
        0,
        "normal"
      );

      response.summary = {
        outcome: run.outcome,
        score: run.score,
        duration_seconds: run.durationSeconds,
        nodes_visited: nodeHistory.length,
        rewards: {
          xp_gained: estimatedXP,
          level_before: profile?.level || 1,
          level_after: profile?.level || 1,
          items_gained: [], // Would need to query items created during this run
        },
      };
    }

    if (includeNodes && run.nodeHistory) {
      response.nodes = JSON.parse(run.nodeHistory);
    }

    res.json(response);
  } catch (error) {
    console.error("Get run error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch run",
      },
    });
  }
});

export default router;

