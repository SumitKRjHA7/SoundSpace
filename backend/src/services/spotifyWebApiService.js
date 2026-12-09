
import { getSpotifyAccessToken } from "./spotifyAuthService.js";

const API_BASE_URL =
  process.env.SPOTIFY_API_BASE_URL ||
  "https://api.spotify.com/v1";

// Common Spotify API request handler
export const spotifyApiRequest = async (endpoint) => {
  const token = await getSpotifyAccessToken();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },

      signal: AbortSignal.timeout(15000),
    }
  );

if (!response.ok) {
  const errorBody = await response.text();

  console.error("Spotify API error details:", {
    status: response.status,
    statusText: response.statusText,
    body: errorBody,
  });

  const error = new Error(
    `Spotify API request failed: HTTP ${response.status}`
  );

  error.statusCode = response.status;

  throw error;
}
  return response.json();
};

// Search Spotify tracks
export const searchSpotifyTracks = async (
  query,
  limit = 10
) => {
  if (typeof query !== "string" || !query.trim()) {
    throw new Error("Search query is required");
  }

  const params = new URLSearchParams({
    q: query.trim(),
    type: "track",
    limit: String(Math.min(10, Math.max(1, limit))),
    market: "IN",
  });

  const data = await spotifyApiRequest(
    `/search?${params.toString()}`
  );

  return (data.tracks?.items || [])
    .filter(Boolean)
    .map((track) => ({
      externalId: track.id,
      title: track.name,

      artist: (track.artists || [])
        .map((artist) => artist.name)
        .join(", "),

      album: track.album?.name || "",

      coverUrl:
        track.album?.images?.[0]?.url || "",

      duration: Math.floor(
        (track.duration_ms || 0) / 1000
      ),

      externalUrl:
        track.external_urls?.spotify || "",

      source: "spotify",
    }));
};
