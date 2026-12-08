
let spotifyApiPromise = null;

export const loadSpotifyIframeApi = () => {
  if (spotifyApiPromise) {
    return spotifyApiPromise;
  }

  spotifyApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");

    const timeout = window.setTimeout(() => {
      script.remove();
      delete window.onSpotifyIframeApiReady;

      reject(new Error("Spotify iFrame API loading timed out"));
    }, 15000);

    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.clearTimeout(timeout);
      resolve(IFrameAPI);
    };

    script.src =
      "https://open.spotify.com/embed/iframe-api/v1";

    script.async = true;

    script.onerror = () => {
      window.clearTimeout(timeout);
      script.remove();
      delete window.onSpotifyIframeApiReady;

      reject(new Error("Failed to load Spotify iFrame API"));
    };

    document.head.appendChild(script);
  }).catch((error) => {
    spotifyApiPromise = null;
    throw error;
  });

  return spotifyApiPromise;
};
