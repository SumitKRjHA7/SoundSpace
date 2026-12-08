
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AudioLines,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage() {
  const { login, register, loading } = useAuth();

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const isLogin = mode === "login";

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (isLogin) {
        await login({
          email: form.email,
          password: form.password,
        });
      } else {
        await register(form);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    }
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setError("");
    setForm({
      name: "",
      email: "",
      password: "",
    });
  };

  return (
    <div className="auth-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="auth-brand">
          <div className="brand-mark">
            <AudioLines size={24} />
          </div>

          <span>
            sound<span>space</span>.
          </span>
        </div>

        <div className="eyebrow">
          YOUR PERSONAL MUSIC SPACE
        </div>

        <h1>
          {isLogin ? "Welcome " : "Create your "}
          <em>{isLogin ? "back." : "space."}</em>
        </h1>

        <p className="auth-description">
          {isLogin
            ? "Sign in to access your personal music collection."
            : "Your music. Your playlists. Your own universe."}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="auth-label">
              FULL NAME

              <div className="auth-input">
                <User size={17} />

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                />
              </div>
            </label>
          )}

          <label className="auth-label">
            EMAIL ADDRESS

            <div className="auth-input">
              <Mail size={17} />

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="auth-label">
            PASSWORD

            <div className="auth-input">
              <Lock size={17} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete={
                  isLogin
                    ? "current-password"
                    : "new-password"
                }
                minLength={isLogin ? undefined : 8}
                required
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword((value) => !value)
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </label>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="primary-button auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Sign in"
              : "Create account"}

            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={switchMode}
            disabled={loading}
          >
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </div>

        <div className="auth-footer">
          YOUR MUSIC. YOUR COLLECTION.
        </div>
      </motion.div>
    </div>
  );
}
