
import "dotenv/config";

let cachedToken = null;
let tokenExpiresAt = 0;

export const getSpotifyAccessToken = async () => {
  // Reuse a valid access token
  if (
    cachedToken &&
    Date.now() < tokenExpiresAt
  ) {
    return cachedToken;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  const tokenUrl =
    process.env.SPOTIFY_TOKEN_URL ||
    "https://accounts.spotify.com/api/token";

  if (!clientId || !clientSecret) {
    throw new Error("Spotify credentials are missing");
  }

  const credentials = Buffer.from(
    `${clientId}:${clientSecret}`
  ).toString("base64");

  const response = await fetch(tokenUrl, {
    method: "POST",

    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },

    body: new URLSearchParams({
      grant_type: "client_credentials",
    }),

    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(
      `Spotify authentication failed: HTTP ${response.status}`
    );
  }

  const data = await response.json();

  if (!data.access_token || !data.expires_in) {
    throw new Error("Invalid Spotify token response");
  }

  cachedToken = data.access_token;

  // Renew the token 60 seconds before expiry
  tokenExpiresAt =
    Date.now() + (data.expires_in - 60) * 1000;

  return cachedToken;
};
