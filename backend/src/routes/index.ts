import { Router } from "express";
import authRoutes from "./auth";
import profileRoutes from "./profile";
import runsRoutes from "./runs";

const router = Router();

// API version prefix
const API_PREFIX = "/api/v1";

// Routes
router.use(`${API_PREFIX}/auth`, authRoutes);
router.use(API_PREFIX, profileRoutes);
router.use(API_PREFIX, runsRoutes);

// Health check (no prefix)
router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default router;

