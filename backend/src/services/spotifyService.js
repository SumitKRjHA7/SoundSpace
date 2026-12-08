
import { getSpotifyUrl } from "../utils/spotify.js";

export const getSpotifyMetadata = async (type, id) => {
  const spotifyUrl = getSpotifyUrl(type, id);

  const endpoint = new URL(
    "https://open.spotify.com/oembed"
  );

  endpoint.searchParams.set("url", spotifyUrl);

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const error = new Error(
      "Unable to retrieve Spotify metadata"
    );

    error.statusCode =
      response.status === 404 ? 404 : 502;

    throw error;
  }

  const data = await response.json();

  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error("Spotify returned invalid metadata");
  }

  return {
    title: data.title.trim(),
    coverUrl: data.thumbnail_url || "",
    externalUrl: spotifyUrl,
    externalId: id,
    source: "spotify",
  };
};
