import Integration from "../models/Integration.js";
import { providers } from "../config/providers.js";

export const getIntegrations = async (req, res) => {
  try {
    const integrations = await Integration.find({
      user: req.userId,
    })
      .select(
        "provider providerUsername connected expiresAt lastSyncedAt"
      )
      .lean();

    const integrationMap = new Map(
      integrations.map((item) => [item.provider, item])
    );

    const result = Object.entries(providers).map(
      ([provider, config]) => {
        const integration = integrationMap.get(provider);

        return {
          provider,
          name: config.name,
          color: config.color,
          enabled: config.enabled,
          connected: Boolean(integration?.connected),
          providerUsername:
            integration?.providerUsername || "",
          lastSyncedAt:
            integration?.lastSyncedAt || null,
          tokenExpired: integration?.expiresAt
            ? new Date(integration.expiresAt) <= new Date()
            : false,
          capabilities: config.capabilities,
        };
      }
    );

    return res.status(200).json({
      success: true,
      count: result.length,
      integrations: result,
    });
  } catch (error) {
    console.error(
      "Get integrations error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch integrations",
    });
  }
};
