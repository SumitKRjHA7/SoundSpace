import React, { useEffect, useRef, useState } from "react";
import { X, Music2, ExternalLink, Info, Loader2 } from "lucide-react";
import { loadSpotifyIframeApi } from "../services/spotifyEmbedService.js";

export default function SpotifyPlayer({ track, onClose, onReady, onPlaybackUpdate }) {
  const containerRef = useRef(null);
  const callbacks = useRef({ onReady, onPlaybackUpdate });
  useEffect(() => { callbacks.current = { onReady, onPlaybackUpdate }; }, [onReady, onPlaybackUpdate]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const trackId = track?.externalId;
  const valid = typeof trackId === "string" && /^[a-zA-Z0-9]{22}$/.test(trackId);

  useEffect(() => {
    if (!valid || !containerRef.current) return;
    let cancelled = false;
    let controller = null;
    const container = containerRef.current;
    const mount = document.createElement("div");
    container.replaceChildren(mount);
    setLoading(true);
    setError("");
    setIsPlaying(false);
    const timer = window.setTimeout(() => {
      if (!cancelled) { setLoading(false); setError("Spotify is taking longer than expected. Try selecting the song again."); }
    }, 20000);
    loadSpotifyIframeApi().then(api => {
      if (cancelled) return;
      api.createController(mount, { width: "100%", height: 152, uri: `spotify:track:${trackId}` }, instance => {
        if (cancelled) { instance.destroy(); return; }
        controller = instance;
        controller.addListener("ready", () => {
          if (cancelled) return;
          window.clearTimeout(timer);
          setLoading(false);
          setError("");
          callbacks.current.onReady?.(controller);
          try { controller.play(); } catch (e) { console.warn("Autoplay request failed", e); }
        });
        controller.addListener("playback_update", event => {
          if (cancelled || !event.data) return;
          setIsPlaying(!event.data.isPaused && !event.data.isBuffering);
          callbacks.current.onPlaybackUpdate?.(event.data);
        });
      });
    }).catch(e => {
      if (cancelled) return;
      window.clearTimeout(timer);
      console.error(e);
      setError("Unable to load Spotify player.");
      setLoading(false);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      try { controller?.destroy(); } catch (e) { console.warn(e); }
      container.replaceChildren();
    };
  }, [trackId, valid]);

  if (!track) return null;
  if (!valid) return <section className="spotify-player-panel"><p>Invalid Spotify track ID.</p><button onClick={onClose}>Close player</button></section>;
  return (
    <section className="spotify-player-panel">
      <div className="spotify-player-header">
        <div className="spotify-player-brand">
          <div className="spotify-player-icon"><Music2 size={22} /></div>
          <div><h3>Spotify Player</h3><span>{isPlaying ? "NOW PLAYING" : "STREAMING VIA SPOTIFY"}</span></div>
        </div>
        <div className="spotify-player-actions">
          <a href={`https://open.spotify.com/track/${trackId}`} target="_blank" rel="noopener noreferrer" title="Open in Spotify"><ExternalLink size={18} /></a>
          <button onClick={onClose} title="Close Spotify player" aria-label="Close Spotify player"><X size={20} /></button>
        </div>
      </div>
      {loading && <div className="spotify-loading"><Loader2 size={22} /><span>Connecting to Spotify...</span></div>}
      {error && <div className="spotify-player-error">{error}</div>}
      <div ref={containerRef} className="spotify-embed-container" />
      <div className="spotify-playback-note"><Info size={15} /><span>Use either player to control playback. If autoplay is blocked, press play inside Spotify.</span></div>
    </section>
  );
}
