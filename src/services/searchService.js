
import api from "./api";

export const searchYouTubeTracks = async (
  query,
  limit = 10
) => {
  if (
    typeof query !== "string" ||
    !query.trim()
  ) {
    throw new Error("Please enter a search query");
  }

  const response = await api.get(
    "/search/youtube",
    {
      params: {
        q: query.trim(),
        limit,
      },
    }
  );

  return response.data;
};
