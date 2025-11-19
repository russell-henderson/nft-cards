import { Router, Request, Response } from "express";
import { ethers } from "ethers";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// Store nonces temporarily (in production, use Redis or database)
const nonceStore = new Map<string, { nonce: string; expiresAt: number }>();
const NONCE_EXPIRY = 5 * 60 * 1000; // 5 minutes

/**
 * POST /auth/nonce
 * Generate a nonce for wallet signature
 */
router.post("/nonce", async (req: Request, res: Response) => {
  try {
    const { address } = req.body;

    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid address format",
        },
      });
    }

    // Generate nonce
    const nonce = crypto.randomUUID();
    const expiresAt = Date.now() + NONCE_EXPIRY;

    // Store nonce
    nonceStore.set(address.toLowerCase(), { nonce, expiresAt });

    // Create message for signing
    const message = `Sign this message to log in to Neon Archivists.\n\nNonce: ${nonce}\nExpires: ${new Date(expiresAt).toISOString()}`;

    res.json({
      address,
      nonce,
      message,
    });
  } catch (error) {
    console.error("Nonce generation error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to generate nonce",
      },
    });
  }
});

/**
 * POST /auth/login
 * Verify signature and issue JWT token
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { address, signature, nonce } = req.body;

    if (!address || !signature || !nonce) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Missing required fields",
        },
      });
    }

    // Check nonce
    const stored = nonceStore.get(address.toLowerCase());
    if (!stored || stored.nonce !== nonce) {
      return res.status(401).json({
        error: {
          code: "AUTH_INVALID_SIGNATURE",
          message: "Invalid or expired nonce",
        },
      });
    }

    if (Date.now() > stored.expiresAt) {
      nonceStore.delete(address.toLowerCase());
      return res.status(401).json({
        error: {
          code: "AUTH_NONCE_EXPIRED",
          message: "Nonce has expired",
        },
      });
    }

    // Recover address from signature
    const message = `Sign this message to log in to Neon Archivists.\n\nNonce: ${nonce}\nExpires: ${new Date(stored.expiresAt).toISOString()}`;
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({
        error: {
          code: "AUTH_INVALID_SIGNATURE",
          message: "Signature verification failed",
        },
      });
    }

    // Remove used nonce
    nonceStore.delete(address.toLowerCase());

    // Upsert player
    await prisma.player.upsert({
      where: { walletAddress: address.toLowerCase() },
      update: { lastSeenAt: new Date() },
      create: {
        walletAddress: address.toLowerCase(),
        lastSeenAt: new Date(),
      },
    });

    // Generate JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET not configured");
    }

    const token = jwt.sign(
      { address: address.toLowerCase() },
      jwtSecret,
      { expiresIn: "1h" }
    );

    res.json({
      access_token: token,
      token_type: "Bearer",
      expires_in: 3600,
      address: address.toLowerCase(),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Login failed",
      },
    });
  }
});

export default router;

