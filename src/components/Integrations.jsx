
import React, { useEffect, useState } from "react";
import {
  Cloud,
  Music2,
  Youtube,
  Headphones,
  RefreshCw,
  CheckCircle2,
  Link2,
  AlertCircle,
} from "lucide-react";

import { getIntegrations } from "../services/integrationService.js";

const providerDetails = {
  spotify: {
    icon: Music2,
    description: "Connect your Spotify music library and playlists.",
  },
  youtube: {
    icon: Youtube,
    description: "Manage YouTube music references and playlists.",
  },
  jiosaavn: {
    icon: Headphones,
    description: "Connect your JioSaavn library when supported.",
  },
};

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadIntegrations = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getIntegrations();

        if (!cancelled) {
          setIntegrations(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Failed to load integrations"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadIntegrations();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <div className="integrations-page">
      <section className="page-heading">
        <div className="eyebrow">
          YOUR CONNECTED MUSIC SERVICES
        </div>

        <h1>
           Music <em>integrations.</em>
        </h1>

        <p>
          Manage your music sources and connected accounts
          in one place.
        </p>
      </section>

      <div className="integrations-toolbar">
        <h2>Music services</h2>

        <button
          className="integration-refresh"
          disabled={loading}
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          <RefreshCw
            size={16}
            className={loading ? "integration-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="integration-error" role="alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="integrations-grid">

        {/* Cloudinary */}
        <article className="integration-card">
          <div className="integration-card-top">
            <div
              className="integration-icon"
              style={{ color: "#4285F4" }}
            >
              <Cloud size={28} />
            </div>

            <span className="integration-status connected">
              Available
            </span>
          </div>

          <h3>Cloudinary</h3>

          <p>
            Your uploaded music, securely organized in your
            personal cloud library.
          </p>

          <div className="integration-features">
            <span><CheckCircle2 size={15} /> Music uploads</span>
            <span><CheckCircle2 size={15} /> Audio playback</span>
            <span><CheckCircle2 size={15} /> Cloud storage</span>
            <span><CheckCircle2 size={15} /> Ad-free playback</span>
          </div>

          <button
            className="integration-button active"
            disabled
          >
            <CheckCircle2 size={17} />
            Built-in storage
          </button>
        </article>

        {/* External providers */}
        {!loading && integrations.map((item) => {
          const details = providerDetails[item.provider];
          const Icon = details?.icon || Music2;

          const status = !item.enabled
            ? "Not enabled"
            : item.connected
              ? item.tokenExpired
                ? "Token expired"
                : "Connected"
              : "Not connected";

          return (
            <article
              className="integration-card"
              key={item.provider}
            >
              <div className="integration-card-top">
                <div
                  className="integration-icon"
                  style={{ color: item.color }}
                >
                  <Icon size={28} />
                </div>

                <span
                  className={`integration-status ${
                    item.enabled &&
                    item.connected &&
                    !item.tokenExpired
                      ? "connected"
                      : "disconnected"
                  }`}
                >
                  {status}
                </span>
              </div>

              <h3>{item.name}</h3>

              <p>{details?.description}</p>

              {item.providerUsername && (
                <div className="integration-account">
                  Account: {item.providerUsername}
                </div>
              )}

              <div className="integration-features">
                {[
                  ["accountConnection", "Account connection"],
                  ["librarySync", "Library synchronization"],
                  ["playlistImport", "Playlist import"],
                  ["audioPlayback", "Audio-only playback"],
                  ["embeddedPlayback", "Embedded playback"],
                ].map(([key, label]) => {
                  const available =
                    item.enabled && item.capabilities?.[key];

                  return (
                    <span
                      key={key}
                      className={
                        available
                          ? "feature-available"
                          : "feature-unavailable"
                      }
                    >
                      {available ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <AlertCircle size={15} />
                      )}
                      {label}
                    </span>
                  );
                })}
              </div>

              {item.lastSyncedAt && (
                <p className="integration-sync-time">
                  Last synced:{" "}
                  {new Date(
                    item.lastSyncedAt
                  ).toLocaleString()}
                </p>
              )}

              <button
                className="integration-button"
                disabled
              >
                <Link2 size={17} />
                {item.connected
                  ? "Manage connection"
                  : "Connect — Coming soon"}
              </button>
            </article>
          );
        })}
      </div>

      {loading && (
        <div className="integration-loading">
          <RefreshCw
            size={20}
            className="integration-spin"
          />
          Loading music services...
        </div>
      )}

      <div className="integration-note">
        <AlertCircle size={19} />

        <div>
          <strong>Your music, your choice.</strong>

          <p>
            SoundSpace does not insert advertisements.
            External playback and synchronization depend
            on each provider's supported features and
            account requirements.
          </p>
        </div>
      </div>
    </div>
  );
}
