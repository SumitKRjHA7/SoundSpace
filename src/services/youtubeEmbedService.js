
let youtubeApiPromise = null;

export const loadYouTubeIframeAPI = () => {
  // API is already available
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  // Prevent duplicate script loading
  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise((resolve, reject) => {
    let settled = false;

    const previousCallback =
      window.onYouTubeIframeAPIReady;

    let script = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    const cleanup = () => {
      clearTimeout(timeout);

      script?.removeEventListener("error", handleError);

      if (
        window.onYouTubeIframeAPIReady === handleReady
      ) {
        window.onYouTubeIframeAPIReady =
          previousCallback;
      }
    };

    const handleReady = () => {
      if (settled) return;

      if (typeof previousCallback === "function") {
        try {
          previousCallback();
        } catch (error) {
          console.warn(error);
        }
      }

      settled = true;
      cleanup();
      resolve(window.YT);
    };

    const handleError = () => {
      if (settled) return;

      settled = true;
      cleanup();
      script?.remove();

      reject(
        new Error("Unable to load YouTube Player API")
      );
    };

    const timeout = setTimeout(handleError, 15000);

    window.onYouTubeIframeAPIReady = handleReady;

    if (!script) {
      script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;

      script.addEventListener("error", handleError);

      document.head.appendChild(script);
    } else {
      script.addEventListener("error", handleError);
    }

    if (window.YT?.Player) {
      handleReady();
    }
  }).catch((error) => {
    youtubeApiPromise = null;
    throw error;
  });

  return youtubeApiPromise;
};
