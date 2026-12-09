import {
  extractYouTubeId,
} from "../utils/youtube.js";

import {
  getYouTubeVideoDetails,
} from "../services/youtubeService.js";
import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";
import Track from "../models/Track.js";
import { extractSpotifyId } from "../utils/spotify.js";
import { getSpotifyMetadata } from "../services/spotifyService.js";

// Upload audio to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "soundspace/tracks",
        resource_type: "video",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    Readable.from(buffer).pipe(stream);
  });
};

// Upload a new track
export const uploadTrack = async (req, res) => {
  let cloudinaryResult;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an audio file",
      });
    }

    const { title, artist, album, genre } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Track title is required",
      });
    }

    cloudinaryResult = await uploadToCloudinary(req.file.buffer);

    const track = await Track.create({
      user: req.userId,
      title: title.trim(),
      artist: artist?.trim() || "Unknown Artist",
      album: album?.trim() || "",
      genre: genre?.trim() || "Other",
      source: "upload",
      audioUrl: cloudinaryResult.secure_url,
      storagePublicId: cloudinaryResult.public_id,
      duration: Math.round(cloudinaryResult.duration || 0),
    });

    return res.status(201).json({
      success: true,
      message: "Track uploaded successfully",
      track,
    });
  } catch (error) {
    if (cloudinaryResult?.public_id) {
      await cloudinary.uploader.destroy(
        cloudinaryResult.public_id,
        { resource_type: "video" }
      ).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Track upload failed",
      error: error.message,
    });
  }
};

// Get all tracks belonging to the logged-in user
export const getMyTracks = async (req, res) => {
  try {
    const tracks = await Track.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tracks.length,
      tracks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get favorite tracks
export const getFavoriteTracks = async (req, res) => {
  try {
    const tracks = await Track.find({
      user: req.userId,
      isFavorite: true,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: tracks.length,
      tracks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a track
export const deleteTrack = async (req, res) => {
  try {
    const track = await Track.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track not found",
      });
    }

    if (track.storagePublicId) {
      await cloudinary.uploader.destroy(
        track.storagePublicId,
        { resource_type: "video" }
      );
    }

    await track.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Track deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add or remove a track from favorites
export const toggleFavorite = async (req, res) => {
  try {
    const track = await Track.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track not found",
      });
    }

    track.isFavorite = !track.isFavorite;
    await track.save();

    return res.status(200).json({
      success: true,
      message: track.isFavorite
        ? "Track added to favorites"
        : "Track removed from favorites",
      track,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addSpotifyTrack = async (req, res) => {
  try {
    const {
      url,
      artist = "Unknown Artist",
      album = "",
      genre = "Other",
    } = req.body || {};

    if (typeof url !== "string" || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: "Spotify URL is required",
      });
    }

    if (
      [artist, album, genre].some(
        (value) => typeof value !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid track metadata",
      });
    }

    const resource = extractSpotifyId(url);

    if (!resource) {
      return res.status(400).json({
        success: false,
        message: "Invalid Spotify URL",
      });
    }

    if (resource.type !== "track") {
      return res.status(400).json({
        success: false,
        message: "Please provide a Spotify track URL",
      });
    }

    // Check for duplicate tracks
    const existingTrack = await Track.findOne({
      user: req.userId,
      source: "spotify",
      externalId: resource.id,
    });

    if (existingTrack) {
      return res.status(409).json({
        success: false,
        message: "This song already exists in your library",
      });
    }

    // Retrieve Spotify metadata
    const metadata = await getSpotifyMetadata(
      resource.type,
      resource.id
    );

    // Save track in MongoDB
    const track = await Track.create({
      user: req.userId,
      title: metadata.title,
      artist: artist.trim() || "Unknown Artist",
      album: album.trim(),
      genre: genre.trim() || "Other",
      source: "spotify",
      externalId: metadata.externalId,
      externalUrl: metadata.externalUrl,
      coverUrl: metadata.coverUrl,
      audioUrl: "",
      storagePublicId: "",
      duration: 0,
      isFavorite: false,
    });

    return res.status(201).json({
      success: true,
      message: "Spotify track added successfully",
      track,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This song already exists in your library",
      });
    }

    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: "Spotify track not found",
      });
    }

    if (
      error.statusCode === 502 ||
      error.name === "TimeoutError" ||
      error.name === "TypeError"
    ) {
      return res.status(502).json({
        success: false,
        message: "Spotify metadata service is unavailable",
      });
    }

    console.error(
      "Spotify import error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to add Spotify track",
    });
  }
};

export const addYouTubeTrack = async (req, res) => {
  try {
    const { url, videoId } = req.body || {};

    const externalId = extractYouTubeId(
      videoId || url
    );

    if (!externalId) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL or video ID",
      });
    }

    // Prevent duplicate imports
    const existingTrack = await Track.findOne({
      user: req.userId,
      source: "youtube",
      externalId,
    });

    if (existingTrack) {
      return res.status(409).json({
        success: false,
        message: "Song already exists in your library",
        track: existingTrack,
      });
    }

    // Retrieve verified metadata from YouTube
    const videos = await getYouTubeVideoDetails(
      externalId
    );

    if (!videos.length) {
      return res.status(404).json({
        success: false,
        message:
          "YouTube video is unavailable or cannot be embedded",
      });
    }

    const metadata = videos[0];

    // Save the track in MongoDB
    const track = await Track.create({
      user: req.userId,

      title: metadata.title,
      artist: metadata.artist || "Unknown Artist",
      album: metadata.album || "",
      genre: metadata.genre || "Other",

      source: "youtube",
      externalId: metadata.externalId,
      externalUrl: metadata.externalUrl,

      coverUrl: metadata.coverUrl,
      duration: metadata.duration,

      audioUrl: "",
      storagePublicId: "",

      isFavorite: false,
    });

    return res.status(201).json({
      success: true,
      message: "YouTube song added successfully",
      track,
    });
  } catch (error) {
    console.error(
      "YouTube import error:",
      error.message
    );

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Song already exists in your library",
      });
    }

    if (error.statusCode === 429) {
      return res.status(429).json({
        success: false,
        message: "YouTube API rate limit exceeded",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to import YouTube song",
    });
  }
};
