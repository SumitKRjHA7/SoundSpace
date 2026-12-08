
import {
  extractSpotifyId,
  getSpotifyUrl,
  getSpotifyEmbedUrl,
} from "./spotify.js";

const testUrls = [
  "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=123",
  "spotify:track:4cOdK2wGLETKBW3PvgPWqT",
  "https://open.spotify.com/intl-en/track/4cOdK2wGLETKBW3PvgPWqT",
  "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
  "https://youtube.com/watch?v=123",
  "invalid-url",
];

for (const url of testUrls) {
  const result = extractSpotifyId(url);

  console.log("\nInput:", url);
  console.log("Result:", result);

  if (result) {
    console.log(
      "Spotify URL:",
      getSpotifyUrl(result.type, result.id)
    );

    console.log(
      "Embed URL:",
      getSpotifyEmbedUrl(result.type, result.id)
    );
  }
}
