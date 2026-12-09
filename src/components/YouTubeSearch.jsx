
import React, { useState } from "react";

import {
  Search,
  Loader2,
  AlertCircle,
  Music2,
  Plus,
  X,
  Check,
} from "lucide-react";

import { importYouTubeTrack } from "../services/trackService.js";
import { searchYouTubeTracks } from "../services/searchService.js";

const formatDuration = (seconds = 0) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
};

export default function YouTubeSearch({
  onClose,
  onImported,
  existingTracks = [],
}) {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const [importingId, setImportingId] = useState(null);
  const [importedIds, setImportedIds] = useState([]);
  const [importMessage, setImportMessage] = useState("");

  // Search music
  const handleSearch = async (event) => {
    event.preventDefault();

    if (loading || importingId) return;

    if (!query.trim()) {
      setError("Please enter a song or artist name");
      return;
    }

    setLoading(true);
    setError("");
    setImportMessage("");
    setTracks([]);
    setSearched(false);

    try {
      const result = await searchYouTubeTracks(query, 10);

      setTracks(result.tracks || []);
      setSearched(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to search music"
      );
    } finally {
      setLoading(false);
    }
  };

  // Check whether a song is already saved
  const isTrackAdded = (videoId) => {
    return (
      importedIds.includes(videoId) ||
      existingTracks.some(
        (track) =>
          track.source?.toLowerCase() === "youtube" &&
          track.externalId === videoId
      )
    );
  };

  // Import a song into MongoDB
  const handleImport = async (track) => {
    if (importingId || isTrackAdded(track.externalId)) {
      return;
    }

    setImportingId(track.externalId);
    setError("");
    setImportMessage("");

    try {
      const result = await importYouTubeTrack(
        track.externalId
      );

      setImportedIds((previous) => [
        ...previous,
        track.externalId,
      ]);

      setImportMessage("Song added to your library");

      if (onImported) {
        try {
          await onImported(result.track);
        } catch {
          setImportMessage(
            "Song saved. Refresh your library to view it."
          );
        }
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setImportedIds((previous) => [
          ...previous,
          track.externalId,
        ]);

        setImportMessage(
          "Song already exists in your library"
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to import song"
        );
      }
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="yt-search-overlay">
      <section
        className="yt-search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search Music"
      >
        {/* Header */}
        <div className="yt-search-header">
          <div className="yt-search-heading">
            <Music2 size={26} color="#D4AF37" />

            <div>
              <h2>Search Music</h2>
              <p>Find and add your favorite songs</p>
            </div>
          </div>

          <button
            type="button"
            className="yt-close-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={22} />
          </button>
        </div>

        {/* Search form */}
        <form
          className="yt-search-form"
          onSubmit={handleSearch}
        >
          <div className="yt-search-input">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search songs or artists..."
              value={query}
              maxLength={200}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              autoFocus
            />
          </div>

          <button
            type="submit"
            className="yt-search-btn"
            disabled={
              loading ||
              importingId !== null ||
              !query.trim()
            }
          >
            {loading ? (
              <Loader2
                size={18}
                className="yt-spinner"
              />
            ) : (
              <Search size={18} />
            )}

            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Import success message */}
        {importMessage && (
          <div
            className="yt-import-success"
            role="status"
          >
            <Check size={18} />
            <span>{importMessage}</span>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div
            className="yt-search-error"
            role="alert"
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="yt-search-empty">
            <Loader2
              size={36}
              className="yt-spinner"
            />
            <p>Searching music...</p>
          </div>
        )}

        {/* Initial empty state */}
        {!loading && !searched && !error && (
          <div className="yt-search-empty">
            <Music2 size={44} />
            <h3>Find your favorite music</h3>
            <p>Enter a song or artist name to begin.</p>
          </div>
        )}

        {/* Search results */}
        {!loading && searched && (
          <div className="yt-search-results">
            <p className="yt-result-count">
              {tracks.length} songs found
            </p>

            {tracks.length === 0 && (
              <div className="yt-search-empty">
                <Music2 size={36} />
                <h3>No songs found</h3>
                <p>Try another song or artist.</p>
              </div>
            )}

            {tracks.map((track) => (
              <div
                className="yt-track-row"
                key={track.externalId}
              >
                {/* Song thumbnail */}
                <div className="yt-track-cover">
                  {track.coverUrl ? (
                    <img
                      src={track.coverUrl}
                      alt=""
                      loading="lazy"
                    />
                  ) : (
                    <Music2 size={24} />
                  )}
                </div>

                {/* Song information */}
                <div className="yt-track-info">
                  <h4 title={track.title}>
                    {track.title}
                  </h4>

                  <p>{track.artist} · YouTube</p>
                </div>

                {/* Song duration */}
                <span className="yt-track-duration">
                  {formatDuration(track.duration)}
                </span>

                {/* Add to library button */}
                <button
                  type="button"
                  className={`yt-add-btn ${
                    isTrackAdded(track.externalId)
                      ? "added"
                      : ""
                  }`}
                  title={
                    isTrackAdded(track.externalId)
                      ? "Already in your library"
                      : "Add to library"
                  }
                  aria-label={
                    isTrackAdded(track.externalId)
                      ? "Already in your library"
                      : "Add to library"
                  }
                  disabled={
                    importingId !== null ||
                    isTrackAdded(track.externalId)
                  }
                  onClick={() => handleImport(track)}
                >
                  {importingId === track.externalId ? (
                    <Loader2
                      size={20}
                      className="yt-spinner"
                    />
                  ) : isTrackAdded(track.externalId) ? (
                    <Check size={20} />
                  ) : (
                    <Plus size={20} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
