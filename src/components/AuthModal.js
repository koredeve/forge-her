"use client";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { SKILLS, PROGRAMS, EXDB } from "@/data/db";

export default function AuthModal({
  isOpen,
  onClose,
  defaultMode = "signin",
  subtitle = "Sign in to sync your streaks, sculpt mastery, and routines across devices."
}) {
  if (!isOpen) return null;
  return (
    <AuthModalInner
      key={defaultMode}
      onClose={onClose}
      defaultMode={defaultMode}
      subtitle={subtitle}
    />
  );
}

function AuthModalInner({ onClose, defaultMode, subtitle }) {
  const { login, signup, loginWithGoogle } = useAuth();
  const [isSignUp, setIsSignUp] = useState(defaultMode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setError("Invalid email or password. Please check and try again.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("An account already exists with this email. Switch to Sign In.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError(err.message || "Failed to authenticate. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      if (err.code === "auth/unauthorized-domain") {
        const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
        setError(`Domain '${host}' is not yet authorized in Firebase Auth settings.`);
      } else if (err.code === "auth/popup-closed-by-user" || err.code === "auth/popup-blocked") {
        setError("Google sign-in popup was closed or blocked. You can also sign in with email and password above.");
      } else if (err.code === "auth/operation-not-allowed" || err.code === "auth/configuration-not-found") {
        setError("Google Sign-In is not enabled in Firebase Authentication.");
      } else {
        setError(err.message || "Google authentication failed. Please try email and password.");
      }
    } finally {
      const isMobile = typeof window !== "undefined" && /Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isMobile) {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="ov show"
      style={{ zIndex: 1240 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        style={{ maxWidth: "420px" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
          <div>
            <span className="kicker-text">FORGE HER</span>
            <h3 id="auth-modal-title" style={{ fontSize: "21px", margin: "4px 0 4px" }}>
              {isSignUp ? "Create your account" : "Welcome back"}
            </h3>
            <p className="mut sm" style={{ margin: 0, lineHeight: 1.45 }}>
              {subtitle}
            </p>
          </div>
          <button className="xbtn" onClick={onClose} aria-label="Close sign in dialog">
            ✕
          </button>
        </div>

        {/* Segmented Mode Switcher */}
        <div className="segmented" style={{ marginBottom: "16px" }}>
          <button
            type="button"
            className={!isSignUp ? "active" : ""}
            onClick={() => {
              setIsSignUp(false);
              setError("");
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={isSignUp ? "active" : ""}
            onClick={() => {
              setIsSignUp(true);
              setError("");
            }}
          >
            Create Account
          </button>
        </div>

        {isSignUp && (
          <div className="inline-notice inline-notice-info" style={{ marginBottom: "14px" }}>
            <strong style={{ display: "block", marginBottom: "2px", fontSize: "12.5px" }}>
              7-Day Free Trial Included
            </strong>
            <span>
              Full access to all {SKILLS.length} sculpt ladders, {PROGRAMS.length} multi-week programs, and {EXDB.length} HD movement guides. No card required.
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="inline-notice inline-notice-err" style={{ marginBottom: "14px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="f">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              className="inp"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="f">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="inp"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", justifyContent: "center", marginTop: "4px" }}
          >
            {loading ? "Please wait..." : isSignUp ? "Create Free Account" : "Sign In"}
          </button>
        </form>

        <div style={{ display: "flex", alignItems: "center", margin: "16px 0", gap: "10px" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--ln)" }} />
          <span className="mut sm" style={{ fontSize: "11.5px" }}>
            or continue with
          </span>
          <div style={{ flex: 1, height: "1px", background: "var(--ln)" }} />
        </div>

        <button
          type="button"
          className="btn gh"
          onClick={handleGoogle}
          disabled={loading}
          style={{ width: "100%", justifyContent: "center", gap: "10px" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.6 14.8c-.3-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" />
          </svg>
          {loading ? "Connecting..." : "Continue with Google"}
        </button>
      </div>
    </div>
  );
}
