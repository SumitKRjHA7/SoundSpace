
import {
  searchYouTubeTracks,
} from "../services/youtubeService.js";

export const searchYouTube = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (
      typeof q !== "string" ||
      !q.trim() ||
      q.trim().length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid search query is required",
      });
    }

    const resultLimit = Math.min(
      20,
      Math.max(1, Math.floor(Number(limit) || 10))
    );

    const tracks = await searchYouTubeTracks(
      q.trim(),
      resultLimit
    );

    return res.status(200).json({
      success: true,
      source: "youtube",
      query: q.trim(),
      count: tracks.length,
      tracks,
    });
  } catch (error) {
    console.error("YouTube search error:", error.message);

    if (error.statusCode === 429) {
      return res.status(429).json({
        success: false,
        message: "YouTube API rate limit exceeded",
      });
    }

    return res.status(502).json({
      success: false,
      message: "Unable to search YouTube at the moment",
    });
  }
};
