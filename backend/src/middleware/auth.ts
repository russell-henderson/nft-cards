import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  walletAddress?: string;
}

export function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      error: {
        code: "AUTH_INVALID_TOKEN",
        message: "Authentication token required",
      },
    });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Server configuration error",
      },
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as { address: string };
    req.walletAddress = decoded.address;
    next();
  } catch (error) {
    res.status(403).json({
      error: {
        code: "AUTH_EXPIRED_TOKEN",
        message: "Token is invalid or expired",
      },
    });
  }
}

