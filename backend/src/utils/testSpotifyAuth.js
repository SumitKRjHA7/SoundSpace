
import { getSpotifyAccessToken } from "../services/spotifyAuthService.js";

const testSpotifyAuth = async () => {
  try {
    console.log("Connecting to Spotify API...");

    const token = await getSpotifyAccessToken();

    console.log("Spotify authentication successful!");

    console.log({
      connected: true,
      tokenReceived: Boolean(token),
      tokenLength: token.length,
    });
  } catch (error) {
    console.error("Authentication failed:");
    console.error(error.message);

    process.exitCode = 1;
  }
};

testSpotifyAuth();
