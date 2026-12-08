
import express from "express";

import {
  getIntegrations,
} from "../controllers/integrationController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all integration statuses
router.get("/", protect, getIntegrations);

export default router;
