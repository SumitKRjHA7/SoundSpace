
import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  loadYouTubeIframeAPI,
} from "../services/youtubeEmbedService.js";

export default function YouTubePlayer({
  track,
  volume = 0.8,
  onClose,
  onReady,
  onPlaybackUpdate,
  onEnded,
}) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);

  const callbacksRef = useRef({});
  const volumeRef = useRef(volume);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const videoId = track?.externalId;

  useEffect(() => {
    callbacksRef.current = {
      onReady,
      onPlaybackUpdate,
      onEnded,
    };
  }, [onReady, onPlaybackUpdate, onEnded]);

  useEffect(() => {
    volumeRef.current = volume;

    if (playerRef.current?.setVolume) {
      playerRef.current.setVolume(
        Math.round(volume * 100)
      );
    }
  }, [volume]);

  useEffect(() => {
    if (!videoId) return;

    let cancelled = false;
    let timer = null;
    let player = null;

    setLoading(true);
    setError("");

    const updatePlayback = () => {
      if (cancelled || !player) return;

      try {
        const currentTime =
          player.getCurrentTime() || 0;

        const duration =
          player.getDuration() || 0;

        const playing =
          player.getPlayerState() === 1;

        callbacksRef.current.onPlaybackUpdate?.({
          currentTime,
          duration,
          playing,
        });
      } catch {
        // Player may not be ready yet
      }
    };

    const initializePlayer = async () => {
      try {
        const YT = await loadYouTubeIframeAPI();

        if (cancelled || !containerRef.current) {
          return;
        }

        containerRef.current.innerHTML = "";

        const playerElement =
          document.createElement("div");

        containerRef.current.appendChild(
          playerElement
        );

        player = new YT.Player(playerElement, {
          width: "100%",
          height: "100%",
          videoId,

          playerVars: {
            autoplay: 0,
            controls: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },

          events: {
            onReady: (event) => {
              if (cancelled) return;

              playerRef.current = event.target;

              event.target.setVolume(
                Math.round(
                  volumeRef.current * 100
                )
              );

              setLoading(false);

              callbacksRef.current.onReady?.({
                play: () => player.playVideo(),

                pause: () => player.pauseVideo(),

                seek: (seconds) =>
                  player.seekTo(seconds, true),

                setVolume: (value) =>
                  player.setVolume(
                    Math.round(value * 100)
                  ),

                getCurrentTime: () =>
                  player.getCurrentTime(),

                getDuration: () =>
                  player.getDuration(),
              });

              updatePlayback();

              timer = setInterval(
                updatePlayback,
                500
              );
            },

            onStateChange: (event) => {
              if (cancelled) return;

              updatePlayback();

              if (
                event.data ===
                YT.PlayerState.ENDED
              ) {
                callbacksRef.current.onEnded?.();
              }
            },

            onError: (event) => {
              if (cancelled) return;

              setLoading(false);

              const messages = {
                2: "Invalid YouTube video ID.",
                5: "Unable to play this video.",
                100: "This video is unavailable.",
                101: "Embedding is disabled for this video.",
                150: "Embedding is disabled for this video.",
                153: "YouTube player identification failed.",
              };

              setError(
                messages[event.data] ||
                "Unable to play this YouTube video."
              );
            },
          },
        });
      } catch (err) {
        if (!cancelled) {
          setLoading(false);

          setError(
            err.message ||
            "Unable to initialize YouTube player."
          );
        }
      }
    };

    initializePlayer();

    return () => {
      cancelled = true;

      if (timer) {
        clearInterval(timer);
      }

      if (player) {
        try {
          player.destroy();
        } catch {
          // Player already destroyed
        }
      }

      playerRef.current = null;

      callbacksRef.current.onReady?.(null);

      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [videoId]);

  if (!track) return null;
   return (
    <div className="youtube-embed-player">

      {/* Loading state */}
      {loading && (
        <div className="youtube-player-loading">
          <Loader2
            size={20}
            className="yt-spinner"
          />
          <span>Loading player...</span>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          className="youtube-player-error"
          role="alert"
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Official YouTube embedded player */}
      <div className="youtube-video-wrapper">
        <div
          ref={containerRef}
          className="youtube-video-container"
        />
      </div>

    </div>
  );
}

