import { Request, Response, NextFunction } from "express";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetAt: number;
  };
}

const store: RateLimitStore = {};

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const key in store) {
    if (store[key].resetAt < now) {
      delete store[key];
    }
  }
}, 5 * 60 * 1000);

/**
 * Rate limiting middleware
 * Limits requests per IP address
 */
export function rateLimit(
  windowMs: number = 60000, // 1 minute
  maxRequests: number = 60 // 60 requests per window
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();

    // Get or create entry
    let entry = store[key];
    if (!entry || entry.resetAt < now) {
      entry = {
        count: 0,
        resetAt: now + windowMs,
      };
      store[key] = entry;
    }

    // Increment count
    entry.count++;

    // Check limit
    if (entry.count > maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests",
        },
      });
      res.setHeader("Retry-After", retryAfter.toString());
      return;
    }

    // Add rate limit headers
    res.setHeader("X-RateLimit-Limit", maxRequests.toString());
    res.setHeader("X-RateLimit-Remaining", Math.max(0, maxRequests - entry.count).toString());
    res.setHeader("X-RateLimit-Reset", new Date(entry.resetAt).toISOString());

    next();
  };
}

/**
 * Stricter rate limit for gameplay endpoints
 */
export function gameplayRateLimit() {
  return rateLimit(60000, 30); // 30 requests per minute
}

