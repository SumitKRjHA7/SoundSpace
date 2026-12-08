
import React, { useState } from "react";
import { motion } from "framer-motion";

import {
  X,
  Upload,
  Music2,
  Plus,
  Link2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  importSpotifyTrack,
} from "../services/trackService.js";

export default function AddMusicModal({
  onClose,
  onUpload,
  onImported,
  busy,
}) {
  const [mode, setMode] = useState("upload");

  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    url: "",
    artist: "",
    album: "",
    genre: "Other",
  });

  const isBusy = busy || importing;

  const genres = [
    "Other",
    "Bollywood",
    "Pop",
    "Rock",
    "Hip Hop",
    "Classical",
    "Electronic",
    "Jazz",
    "Indie",
    "Punjabi",
    "Devotional",
    "Instrumental",
  ];

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleClose = () => {
    if (!isBusy) {
      onClose();
    }
  };

  const handleSpotifyImport = async (event) => {
    event.preventDefault();

    if (isBusy) return;

    if (!form.url.trim()) {
      setError("Please enter a Spotify track URL");
      return;
    }

    setImporting(true);
    setError("");

    try {
      const result = await importSpotifyTrack({
        url: form.url.trim(),
        artist: form.artist.trim(),
        album: form.album.trim(),
        genre: form.genre,
      });

      await onImported(result.track);

      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to import Spotify track"
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10 }}
        className="modal add-music-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <div className="eyebrow">
              YOUR COLLECTION
            </div>

            <h2>
              Add <em>your music.</em>
            </h2>
          </div>

          <button
            onClick={handleClose}
            disabled={isBusy}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        {/* Music source selection */}

        <div className="music-import-tabs">
          <button
            type="button"
            disabled={isBusy}
            className={`music-import-tab ${
              mode === "upload" ? "selected" : ""
            }`}
            onClick={() => switchMode("upload")}
          >
            <Upload size={23} />
            <span>Upload audio</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            className={`music-import-tab ${
              mode === "spotify" ? "selected" : ""
            }`}
            onClick={() => switchMode("spotify")}
          >
            <Music2
              size={23}
              style={{ color: "#1DB954" }}
            />

            <span>Spotify</span>
          </button>
        </div>

        {/* Local audio upload */}

        {mode === "upload" && (
          <div className="music-upload-panel">
            <p>
              Upload your own audio files to your
              personal cloud music library.
            </p>

            <div className="local-upload">
              <label>
                {busy ? (
                  <Loader2
                    size={18}
                    className="integration-spin"
                  />
                ) : (
                  <Upload size={18} />
                )}

                {busy
                  ? "Uploading music..."
                  : "Upload audio files"}

                <input
                  type="file"
                  accept="audio/*"
                  multiple
                  disabled={isBusy}
                  onChange={onUpload}
                />
              </label>

              <span>
                MP3, WAV, M4A and other supported
                audio formats.
              </span>
            </div>

            <p className="modal-note">
              Your uploaded audio is stored in
              Cloudinary and linked to your account.
            </p>
          </div>
        )}

        {/* Spotify import */}

        {mode === "spotify" && (
          <form
            className="spotify-import-form"
            onSubmit={handleSpotifyImport}
          >
            <p>
              Copy a song link from Spotify and add
              it to your SoundSpace library.
            </p>

            <label>
              SPOTIFY TRACK URL

              <div className="spotify-url-input">
                <Link2 size={17} />

                <input
                  type="text"
                  required
                  disabled={isBusy}
                  value={form.url}
                  onChange={(event) =>
                    updateField("url", event.target.value)
                  }
                  placeholder="https://open.spotify.com/track/..."
                />
              </div>
            </label>

            <label>
              ARTIST NAME (OPTIONAL)

              <input
                type="text"
                disabled={isBusy}
                value={form.artist}
                onChange={(event) =>
                  updateField("artist", event.target.value)
                }
                placeholder="Enter artist name"
              />
            </label>

            <label>
              ALBUM NAME (OPTIONAL)

              <input
                type="text"
                disabled={isBusy}
                value={form.album}
                onChange={(event) =>
                  updateField("album", event.target.value)
                }
                placeholder="Enter album name"
              />
            </label>

            <label>
              GENRE

              <select
                disabled={isBusy}
                value={form.genre}
                onChange={(event) =>
                  updateField("genre", event.target.value)
                }
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </label>

            {error && (
              <div
                className="spotify-import-error"
                role="alert"
              >
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="primary-button spotify-import-button"
              disabled={isBusy || !form.url.trim()}
            >
              {importing ? (
                <>
                  <Loader2
                    size={17}
                    className="integration-spin"
                  />
                  Importing song...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Import Spotify song
                </>
              )}
            </button>

            <p className="modal-note">
              Spotify song information is saved to
              your library. Audio files are not
              downloaded from Spotify.
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
}
