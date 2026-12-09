
import express from "express";

import {
  searchYouTube,
} from "../controllers/searchController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/youtube", protect, searchYouTube);

export default router;
