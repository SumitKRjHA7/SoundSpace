
import express from "express";

import {
  uploadTrack,
  getMyTracks,
  deleteTrack,
  toggleFavorite,
  getFavoriteTracks,
  addSpotifyTrack,
  addYouTubeTrack,
} from "../controllers/trackController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload local music
router.post("/upload", protect, upload.single("audio"), uploadTrack);

// Import Spotify music
router.post("/spotify", protect, addSpotifyTrack);

// Import YouTube music
router.post("/youtube", protect, addYouTubeTrack);

// Retrieve tracks
router.get("/", protect, getMyTracks);

// Retrieve favorite tracks
router.get("/favorites", protect, getFavoriteTracks);

// Toggle favorite
router.patch("/:id/favorite", protect, toggleFavorite);

// Delete track
router.delete("/:id", protect, deleteTrack);

export default router;
