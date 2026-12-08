
import api from "./api.js";

export const getIntegrations = async () => {
  const response = await api.get("/integrations");
  return response.data.integrations;
};
