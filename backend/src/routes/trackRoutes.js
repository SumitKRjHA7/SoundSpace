
import express from "express";

import {
  uploadTrack,
  getMyTracks,
  getFavoriteTracks,
  deleteTrack,
  toggleFavorite,
  addSpotifyTrack,
} from "../controllers/trackController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload audio files
router.post(
  "/upload",
  protect,
  upload.single("audio"),
  uploadTrack
);

// Import Spotify track
router.post("/spotify", protect, addSpotifyTrack);

// Fetch music library
router.get("/", protect, getMyTracks);

// Fetch favorite tracks
router.get("/favorites", protect, getFavoriteTracks);

// Delete track
router.delete("/:id", protect, deleteTrack);

// Toggle favorite
router.patch("/:id/favorite", protect, toggleFavorite);

export default router;
