
import api from "./api.js";

// Fetch all playlists
export const getMyPlaylists = async () => {
  const response = await api.get("/playlists");
  return response.data.playlists;
};

// Create a playlist
export const createPlaylist = async (
  name,
  description = "",
  coverUrl = ""
) => {
  const response = await api.post("/playlists", {
    name,
    description,
    coverUrl,
  });

  return response.data.playlist;
};

// Add a track to a playlist
export const addTrackToPlaylist = async (
  playlistId,
  trackId
) => {
  const response = await api.post(
    `/playlists/${playlistId}/tracks`,
    { trackId }
  );

  return response.data.playlist;
};

// Remove a track from a playlist
export const removeTrackFromPlaylist = async (
  playlistId,
  trackId
) => {
  const response = await api.delete(
    `/playlists/${playlistId}/tracks/${trackId}`
  );

  return response.data.playlist;
};

// Delete a playlist
export const deletePlaylist = async (playlistId) => {
  const response = await api.delete(
    `/playlists/${playlistId}`
  );

  return response.data;
};
