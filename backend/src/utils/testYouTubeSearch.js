
import {
  searchYouTubeTracks,
} from "../services/youtubeService.js";

const formatDuration = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
};

const testYouTubeSearch = async () => {
  try {
    console.log("Searching YouTube...");

    const tracks = await searchYouTubeTracks(
      "Arijit Singh",
      5
    );

    console.log("YouTube search successful!");
    console.log(`Tracks found: ${tracks.length}`);

    console.table(
      tracks.map((track) => ({
        title: track.title,
        artist: track.artist,
        duration: formatDuration(track.duration),
        videoId: track.externalId,
        embeddable: track.embeddable,
      }))
    );
  } catch (error) {
    console.error("YouTube search failed:");
    console.error(error.message);

    process.exitCode = 1;
  }
};

testYouTubeSearch();
