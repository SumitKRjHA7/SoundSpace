
import api from "./api.js";

// Fetch all tracks
export const getMyTracks = async () => {
  const response = await api.get("/tracks");
  return response.data.tracks;
};

// Upload audio to Cloudinary
export const uploadTrack = async (file, metadata = {}) => {
  const formData = new FormData();

  formData.append("audio", file);

  formData.append(
    "title",
    metadata.title || file.name.replace(/\.[^/.]+$/, "")
  );

  formData.append(
    "artist",
    metadata.artist || "Unknown Artist"
  );

  formData.append(
    "album",
    metadata.album || "Local Music"
  );

  formData.append(
    "genre",
    metadata.genre || "Other"
  );

  const response = await api.post(
    "/tracks/upload",
    formData
  );

  return response.data;
};

// Fetch favorite tracks
export const getFavoriteTracks = async () => {
  const response = await api.get("/tracks/favorites");
  return response.data.tracks;
};

// Like or unlike a track
export const toggleFavorite = async (trackId) => {
  const response = await api.patch(
    `/tracks/${trackId}/favorite`
  );

  return response.data.track;
};

// Delete a track
export const deleteTrack = async (trackId) => {
  const response = await api.delete(
    `/tracks/${trackId}`
  );

  return response.data;
};


export const importSpotifyTrack = async (metadata) => {
  const response = await api.post("/tracks/spotify", {
    url: metadata.url,
    artist: metadata.artist || "Unknown Artist",
    album: metadata.album || "",
    genre: metadata.genre || "Other",
  });

  return response.data;
};


export const importYouTubeTrack = async (videoId) => {
  const response = await api.post("/tracks/youtube", {
    videoId,
  });

  return response.data;
};
