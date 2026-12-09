
export const extractYouTubeId = (value) => {
  if (typeof value !== "string") return null;

  const input = value.trim();
  const idPattern = /^[a-zA-Z0-9_-]{11}$/;

  // Direct YouTube video ID
  if (idPattern.test(input)) {
    return input;
  }

  try {
    const url = new URL(input);

    if (url.protocol !== "https:") {
      return null;
    }

    const hostname = url.hostname.toLowerCase();

    let videoId = null;

    // Short YouTube links
    if (hostname === "youtu.be") {
      videoId = url.pathname.split("/")[1];
    }

    // Standard YouTube links
    else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "music.youtube.com",
      ].includes(hostname)
    ) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else {
        const parts = url.pathname.split("/");

        if (
          ["embed", "shorts", "live"].includes(parts[1])
        ) {
          videoId = parts[2];
        }
      }
    }

    return idPattern.test(videoId || "")
      ? videoId
      : null;
  } catch {
    return null;
  }
};

export const getYouTubeUrl = (videoId) =>
  `https://www.youtube.com/watch?v=${videoId}`;

export const getYouTubeEmbedUrl = (videoId) =>
  `https://www.youtube.com/embed/${videoId}`;
