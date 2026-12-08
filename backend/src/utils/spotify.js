
export const extractSpotifyId = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const input = value.trim();

  // Support Spotify URI format
  const uriMatch = input.match(
    /^spotify:(track|album|playlist):([a-zA-Z0-9]{22})$/
  );

  if (uriMatch) {
    return {
      type: uriMatch[1],
      id: uriMatch[2],
    };
  }

  // Support Spotify share URLs
  try {
    const url = new URL(input);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "open.spotify.com" ||
      url.port ||
      url.username ||
      url.password
    ) {
      return null;
    }

    const parts = url.pathname
      .split("/")
      .filter(Boolean);

    // Remove optional international prefix
    if (parts[0]?.startsWith("intl-")) {
      parts.shift();
    }

    // Support embedded Spotify URLs
    if (parts[0] === "embed") {
      parts.shift();
    }

    const [type, id] = parts;

    const supportedTypes = [
      "track",
      "album",
      "playlist",
    ];

    if (
      parts.length !== 2 ||
      !supportedTypes.includes(type) ||
      !/^[a-zA-Z0-9]{22}$/.test(id || "")
    ) {
      return null;
    }

    return { type, id };
  } catch {
    return null;
  }
};

export const getSpotifyUrl = (type, id) => {
  return `https://open.spotify.com/${type}/${id}`;
};

export const getSpotifyEmbedUrl = (type, id) => {
  return `https://open.spotify.com/embed/${type}/${id}`;
};
