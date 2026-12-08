
import mongoose from "mongoose";

const integrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    provider: {
      type: String,
      enum: ["spotify", "youtube", "jiosaavn"],
      required: true,
    },

    providerUserId: {
      type: String,
      required: true,
    },

    providerUsername: {
      type: String,
      default: "",
    },

    accessToken: {
      type: String,
      required: true,
      select: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    expiresAt: {
      type: Date,
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },

    connected: {
      type: Boolean,
      default: true,
    },

    scopes: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

integrationSchema.index(
  { user: 1, provider: 1 },
  { unique: true }
);

export default mongoose.model(
  "Integration",
  integrationSchema
);
