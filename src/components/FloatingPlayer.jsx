
import React, { useState, useRef } from "react";
import { motion } from "framer-motion";

import {
  AudioLines,
  Maximize2,
  Minimize2,
  Minus,
  X,
  GripHorizontal,
} from "lucide-react";

export default function FloatingPlayer({
  children,
  track,
  onClose,
}) {
  const [mode, setMode] = useState("mini");

  const constraintsRef = useRef(null);

  const isExpanded = mode === "expanded";

  const toggleExpand = () => {
    setMode((previous) =>
      previous === "expanded"
        ? "mini"
        : "expanded"
    );
  };

  const minimizePlayer = () => {
    setMode("mini");
  };

  if (!track) return null;

  return (
    <div
      ref={constraintsRef}
      className="floating-player-boundary"
    >
      <motion.section
        className={`floating-player ${
          isExpanded
            ? "floating-player-expanded"
            : "floating-player-mini"
        }`}
        drag={!isExpanded}
        dragConstraints={constraintsRef}
        dragMomentum={false}
        dragElastic={0}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        role="region"
        aria-label="Floating music player"
      >
        {/* Window header */}

        <div className="floating-player-header">
          <div className="floating-player-heading">
            <GripHorizontal
              size={15}
              className="floating-drag-icon"
            />

            <AudioLines
              size={16}
              color="#D4AF37"
            />

            <span>Now Playing</span>
          </div>

          {/* Window controls */}

          <div className="floating-window-controls">
            {isExpanded && (
              <button
                type="button"
                onClick={minimizePlayer}
                onPointerDown={(event) =>
                  event.stopPropagation()
                }
                title="Minimize player"
                aria-label="Minimize player"
              >
                <Minus size={15} />
              </button>
            )}

            <button
              type="button"
              onClick={toggleExpand}
              onPointerDown={(event) =>
                event.stopPropagation()
              }
              title={
                isExpanded
                  ? "Restore mini-player"
                  : "Expand player"
              }
              aria-label={
                isExpanded
                  ? "Restore mini-player"
                  : "Expand player"
              }
            >
              {isExpanded ? (
                <Minimize2 size={15} />
              ) : (
                <Maximize2 size={15} />
              )}
            </button>

            <button
              type="button"
              className="floating-close-btn"
              onClick={onClose}
              onPointerDown={(event) =>
                event.stopPropagation()
              }
              title="Close player"
              aria-label="Close player"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Embedded music player */}

        <div
          className="floating-player-content"
          onPointerDown={(event) =>
            event.stopPropagation()
          }
        >
          {children}
        </div>

        {/* Current track information */}

        <div className="floating-track-info">
          <h4 title={track.title}>
            {track.title}
          </h4>

          <p>
            {track.artist || "Unknown Artist"}
          </p>

          <span className="floating-source-label">
            {track.source}
          </span>
        </div>
      </motion.section>
    </div>
  );
}
