
import api from "./api.js";

// Register a new user
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);

  if (response.data.token) {
    localStorage.setItem(
      "soundspace_token",
      response.data.token
    );

    localStorage.setItem(
      "soundspace_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

// Login existing user
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);

  if (response.data.token) {
    localStorage.setItem(
      "soundspace_token",
      response.data.token
    );

    localStorage.setItem(
      "soundspace_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("soundspace_token");
  localStorage.removeItem("soundspace_user");
};

// Get current user
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem("soundspace_user");
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

// Check whether a token is stored
export const isAuthenticated = () => {
  return Boolean(
    localStorage.getItem("soundspace_token")
  );
};
