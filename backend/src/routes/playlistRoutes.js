
import express from "express";

import {
  createPlaylist,
  getMyPlaylists,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  deletePlaylist,
} from "../controllers/playlistController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create playlist
router.post("/", protect, createPlaylist);

// Get all playlists
router.get("/", protect, getMyPlaylists);

// Add track to playlist
router.post("/:id/tracks", protect, addTrackToPlaylist);

// Remove track from playlist
router.delete("/:id/tracks/:trackId", protect, removeTrackFromPlaylist);

// Delete playlist
router.delete("/:id", protect, deletePlaylist);

export default router;
