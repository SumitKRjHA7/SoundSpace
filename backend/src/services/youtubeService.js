
import "dotenv/config";

const API_BASE_URL =
  process.env.YOUTUBE_API_BASE_URL ||
  "https://www.googleapis.com/youtube/v3";

// Common YouTube API request handler
export const youtubeApiRequest = async (
  endpoint,
  parameters = {}
) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("YouTube API key is missing");
  }

  const params = new URLSearchParams({
    ...parameters,
    key: apiKey,
  });

  const response = await fetch(
    `${API_BASE_URL}/${endpoint}?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(15000),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.error?.message ||
      `YouTube API error: HTTP ${response.status}`
    );

    error.statusCode = response.status;
    throw error;
  }

  return data;
};

// Convert ISO 8601 duration to seconds
export const parseYouTubeDuration = (duration) => {
  const match = duration?.match(
    /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/
  );

  if (!match) return 0;

  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const minutes = Number(match[3] || 0);
  const seconds = Number(match[4] || 0);

  return (
    days * 86400 +
    hours * 3600 +
    minutes * 60 +
    seconds
  );
};

// Normalize YouTube video metadata
const normalizeVideo = (video) => ({
  externalId: video.id,
  title: video.snippet.title,
  artist: video.snippet.channelTitle,
  album: "",
  genre: "Other",

  coverUrl:
    video.snippet.thumbnails?.high?.url ||
    video.snippet.thumbnails?.medium?.url ||
    video.snippet.thumbnails?.default?.url ||
    "",

  duration: parseYouTubeDuration(
    video.contentDetails?.duration
  ),

  externalUrl:
    `https://www.youtube.com/watch?v=${video.id}`,

  source: "youtube",

  embeddable: video.status?.embeddable === true,
});

// Retrieve multiple video details in one request
export const getYouTubeVideoDetails = async (videoIds) => {
  const ids = Array.isArray(videoIds)
    ? videoIds
    : [videoIds];

  const validIds = [...new Set(ids)].filter(
    (id) =>
      typeof id === "string" &&
      /^[a-zA-Z0-9_-]{11}$/.test(id)
  );

  if (!validIds.length) return [];

  if (validIds.length > 50) {
    throw new Error("Maximum 50 video IDs per request");
  }

  const data = await youtubeApiRequest("videos", {
    part: "snippet,contentDetails,status",
    id: validIds.join(","),
  });

  return (data.items || [])
    .map(normalizeVideo)
    .filter((video) => video.embeddable);
};

// Optimized YouTube music search
export const searchYouTubeTracks = async (
  query,
  limit = 10
) => {
  if (typeof query !== "string" || !query.trim()) {
    throw new Error("Search query is required");
  }

  const resultLimit = Math.min(
    50,
    Math.max(1, Math.floor(Number(limit) || 10))
  );

  // Fetch additional candidates for filtering
  const data = await youtubeApiRequest("search", {
    part: "snippet",
    q: `${query.trim()} song`,
    type: "video",
    videoCategoryId: "10",
    videoEmbeddable: "true",
    videoSyndicated: "true",
    order: "relevance",

    maxResults: String(
      Math.min(50, resultLimit * 3)
    ),

    regionCode: "IN",
  });

  const videoIds = (data.items || [])
    .map((item) => item.id?.videoId)
    .filter(Boolean);

  if (!videoIds.length) return [];

  // Retrieve detailed video metadata
  const videos = await getYouTubeVideoDetails(videoIds);

  // Preserve original search relevance order
  const videoMap = new Map(
    videos.map((video) => [
      video.externalId,
      video,
    ])
  );

  return videoIds
    .map((id) => videoMap.get(id))
    .filter(Boolean)

    // Exclude short clips and long compilations
    .filter(
      (video) =>
        video.duration >= 60 &&
        video.duration <= 900
    )

    // Exclude common non-song content
    .filter(
      (video) =>
        !/\b(interview|reaction|shorts|playlist|jukebox|compilation|podcast)\b/i.test(
          video.title
        )
    )

    // Return the requested number of results
    .slice(0, resultLimit);
};
