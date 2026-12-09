import "dotenv/config";
import express from "express";
import cors from "cors";
import searchRoutes from "./routes/searchRoutes.js";
import { connectDB } from "./config/db.js";

import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/authRoutes.js";
import trackRoutes from "./routes/trackRoutes.js";
import playlistRoutes from "./routes/playlistRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

// Root endpoint
app.get("/", (_req, res) => {
  res.json({
    name: "SoundSpace API",
    status: "running",
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/search", searchRoutes);

// Start server
try {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `SoundSpace API running at http://localhost:${PORT}`
    );
  });
} catch (error) {
  console.error(
    "Failed to start SoundSpace API:",
    error.message
  );

  process.exit(1);
}
