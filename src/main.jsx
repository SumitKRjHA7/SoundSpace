
import React from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import AuthPage from "./components/AuthPage.jsx";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext.jsx";

import "./styles.css";

function Root() {
  const { authenticated } = useAuth();

  return authenticated ? <App /> : <AuthPage />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </React.StrictMode>
);
