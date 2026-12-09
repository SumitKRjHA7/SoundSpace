
import {
  searchSpotifyTracks,
} from "../services/spotifyWebApiService.js";

const testSpotifySearch = async () => {
  try {
    console.log("Searching Spotify...");

    const tracks = await searchSpotifyTracks(
      "Arijit Singh",
      5
    );

    console.log("Spotify search successful!");
    console.log(`Tracks found: ${tracks.length}`);

    console.table(
      tracks.map((track) => ({
        title: track.title,
        artist: track.artist,
        album: track.album,
        duration: track.duration,
      }))
    );
  } catch (error) {
    console.error("Spotify search failed:");
    console.error(error.message);

    process.exitCode = 1;
  }
};

testSpotifySearch();
