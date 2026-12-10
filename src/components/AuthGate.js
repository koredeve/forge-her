"use client";
import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AuthGate({ title, subtitle, children }) {
  const { user, loading, openAuthModal } = useAuth();

  if (loading && !user) {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <p className="mut sm">Loading your account...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="vw active" style={{ maxWidth: "560px", margin: "32px auto", textAlign: "center" }}>
        <div className="card" style={{ padding: "36px 24px", position: "relative" }}>
          <span className="kicker-text" style={{ marginBottom: "8px", display: "block" }}>
            ACCOUNT & CLOUD SYNC
          </span>

          <h1 className="pg" style={{ fontSize: "clamp(1.6rem, 4vw, 2.2rem)", margin: "0 0 10px" }}>
            {title || "Sign In to Your Profile"}
          </h1>

          <p className="sub" style={{ margin: "0 auto 24px", maxWidth: "420px" }}>
            {subtitle || "Create a free account to sync your progress across devices and manage your membership."}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "320px", margin: "0 auto" }}>
            <button
              className="btn btn-primary"
              style={{ justifyContent: "center" }}
              onClick={() => openAuthModal(`Sign in or create a free account to access ${title || "your profile"}.`)}
            >
              Sign In / Create Free Account
            </button>
            <Link href="/progress" className="btn gh" style={{ justifyContent: "center" }}>
              View Local Guest Progress
            </Link>
            <Link href="/" className="btn gh sm" style={{ justifyContent: "center" }}>
              Back to Home
            </Link>
          </div>

          <div
            className="meta-inline"
            style={{
              marginTop: "24px",
              paddingTop: "18px",
              borderTop: "1px solid var(--ln)",
              justifyContent: "center"
            }}
          >
            <span>Free forever tier</span>
            <span aria-hidden="true">·</span>
            <span>No card required</span>
            <span aria-hidden="true">·</span>
            <span>Cloud sync</span>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
