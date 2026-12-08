
import mongoose from "mongoose";

const trackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    artist: { type: String, default: "Unknown Artist" },
    album: { type: String, default: "" },
    genre: { type: String, default: "Other" },
    coverUrl: { type: String, default: "" },

    source: {
      type: String,
      enum: ["upload", "spotify", "youtube"],
      required: true,
    },

    externalId: { type: String, default: "" },
    externalUrl: { type: String, default: "" },

    audioUrl: { type: String, default: "" },
    storagePublicId: { type: String, default: "" },

    duration: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

trackSchema.index(
  { user: 1, source: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      externalId: { $type: "string", $gt: "" },
    },
  }
);

export default mongoose.model("Track", trackSchema);
