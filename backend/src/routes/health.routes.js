import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected ? "SoundSpace API and database are ready." : "API is running, but database is not connected.",
    database: connected ? "connected" : "disconnected",
  });
});

export default router;
