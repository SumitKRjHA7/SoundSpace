
import Playlist from "../models/Playlist.js";
import Track from "../models/Track.js";

// Create a new playlist
export const createPlaylist = async (req, res) => {
  try {
    const { name, description, coverUrl } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Playlist name is required",
      });
    }

    const playlist = await Playlist.create({
      user: req.userId,
      name: name.trim(),
      description: description?.trim() || "",
      coverUrl: coverUrl?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Playlist created successfully",
      playlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all playlists of the logged-in user
export const getMyPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({
      user: req.userId,
    })
      .populate("tracks")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: playlists.length,
      playlists,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add a track to a playlist
export const addTrackToPlaylist = async (req, res) => {
  try {
    const { trackId } = req.body;

    if (!trackId) {
      return res.status(400).json({
        success: false,
        message: "Track ID is required",
      });
    }

    const playlist = await Playlist.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: "Playlist not found",
      });
    }

    const track = await Track.findOne({
      _id: trackId,
      user: req.userId,
    });

    if (!track) {
      return res.status(404).json({
        success: false,
        message: "Track not found in your library",
      });
    }

    const alreadyExists = playlist.tracks.some(
      (id) => id.equals(track._id)
    );

    if (alreadyExists) {
      return res.status(409).json({
        success: false,
        message: "Track already exists in this playlist",
      });
    }

    playlist.tracks.push(track._id);
    await playlist.save();

    await playlist.populate("tracks");

    return res.status(200).json({
      success: true,
      message: "Track added to playlist",
      playlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove a track from a playlist
export const removeTrackFromPlaylist = async (req, res) => {
  try {
    const { trackId } = req.params;

    const playlist = await Playlist.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: "Playlist not found",
      });
    }

    const trackExists = playlist.tracks.some(
      (id) => id.toString() === trackId
    );

    if (!trackExists) {
      return res.status(404).json({
        success: false,
        message: "Track not found in this playlist",
      });
    }

    playlist.tracks.pull(trackId);
    await playlist.save();
    await playlist.populate("tracks");

    return res.status(200).json({
      success: true,
      message: "Track removed from playlist",
      playlist,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete a playlist
export const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: "Playlist not found",
      });
    }

    await playlist.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Playlist deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
