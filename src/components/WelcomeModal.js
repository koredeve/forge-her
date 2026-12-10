"use client";
import React, { useState, useEffect } from "react";
import ForgeHerLogo from "./ForgeHerLogo";
import { useAuth } from "@/context/AuthContext";
import { EXDB, SKILLS, PROGRAMS } from "@/data/db";
import { haptics } from "@/lib/haptics";

export default function WelcomeModal({ isOpen, onClose, onStartWorkout }) {
  if (!isOpen) return null;
  return <WelcomeModalInner onClose={onClose} onStartWorkout={onStartWorkout} />;
}

function WelcomeModalInner({ onClose, onStartWorkout }) {
  const { user, isPro, trialClaimed, claimFreeTrial, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState("pillars");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleClaim = async () => {
    setClaimError("");
    haptics.success();
    if (!user) {
      onClose();
      openAuthModal("Create a free account to activate your 7-day Goddess free trial.", "signup");
      return;
    }
    setClaiming(true);
    try {
      await claimFreeTrial();
      onClose();
    } catch (e) {
      setClaimError(e?.message || "Could not activate your free trial right now.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      className="ov show"
      style={{ zIndex: 1250 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="ForgeHer Method Overview"
    >
      <div
        className="sheet"
        style={{
          maxWidth: "520px",
          display: "flex",
          flexDirection: "column",
          gap: "14px"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
          <div>
            <ForgeHerLogo size="small" />
            <div className="kicker-text" style={{ marginTop: "6px", fontSize: "10.5px" }}>
              {EXDB.length} Movements · {SKILLS.length} Sculpt Ladders · {PROGRAMS.length} Programs
            </div>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close guide">
            ✕
          </button>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="segmented" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", width: "100%" }}>
          <button
            type="button"
            className={activeTab === "pillars" ? "on" : ""}
            onClick={() => {
              haptics.light();
              setActiveTab("pillars");
            }}
          >
            3 Pillars
          </button>
          <button
            type="button"
            className={activeTab === "protocol" ? "on" : ""}
            onClick={() => {
              haptics.light();
              setActiveTab("protocol");
            }}
          >
            Vacuum
          </button>
          <button
            type="button"
            className={activeTab === "cycle" ? "on" : ""}
            onClick={() => {
              haptics.light();
              setActiveTab("cycle");
            }}
          >
            Cycle Sync
          </button>
        </div>

        {/* Scrollable Tab Body */}
        <div style={{ overflowY: "auto", overflowX: "hidden", flex: 1, maxHeight: "52vh" }}>
          {activeTab === "pillars" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--tx)", fontSize: "13.5px", display: "block", marginBottom: "4px" }}>
                  1. The Internal Corset (TVA Vacuums)
                </b>
                <p style={{ color: "var(--mut)", fontSize: "12.5px", lineHeight: 1.5, margin: 0 }}>
                  Trains the deep Transverse Abdominis belt to draw the abdominal wall inward cleanly rather than thickening external obliques.
                </p>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--tx)", fontSize: "13.5px", display: "block", marginBottom: "4px" }}>
                  2. Hourglass Glute Activation
                </b>
                <p style={{ color: "var(--mut)", fontSize: "12.5px", lineHeight: 1.5, margin: 0 }}>
                  Targets gluteus medius and maximus through hip abduction, bridges, and unilateral control without quad-dominant bulk.
                </p>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--tx)", fontSize: "13.5px", display: "block", marginBottom: "4px" }}>
                  3. Poised Posture & Upper Tone
                </b>
                <p style={{ color: "var(--mut)", fontSize: "12.5px", lineHeight: 1.5, margin: 0 }}>
                  Thoracic extension drills and progressive push-up ladders reverse desk slouch, align collarbones, and firm the arms and upper chest.
                </p>
              </div>
            </div>
          )}

          {activeTab === "protocol" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--acc)", fontSize: "13px", display: "block", marginBottom: "8px" }}>
                  Daily Morning Stomach Vacuum Protocol
                </b>
                <ol style={{ paddingLeft: "18px", color: "var(--tx-dim)", fontSize: "12.5px", lineHeight: 1.6, margin: 0 }}>
                  <li>Perform upon waking while your stomach is completely empty.</li>
                  <li>Exhale 100% of the air out of your lungs.</li>
                  <li>Draw your navel inward toward your spine and slightly under your ribcage.</li>
                  <li>Hold for 20 seconds while taking shallow breaths. Repeat 3 rounds.</li>
                </ol>
              </div>
              <div className="inline-notice">
                Consistent daily TVA practice builds noticeable waist control and posture awareness within 14 days.
              </div>
            </div>
          )}

          {activeTab === "cycle" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--acc)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                  Follicular Phase (Days 1–14)
                </b>
                <p style={{ color: "var(--mut)", fontSize: "12.5px", lineHeight: 1.5, margin: 0 }}>
                  Estrogen rises alongside energy and recovery. Ideal window for push-up progressions, glute ladders, and higher-tempo sculpt circuits.
                </p>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "12px 14px" }}>
                <b style={{ color: "var(--acc-gold)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                  Luteal Phase (Days 15–28)
                </b>
                <p style={{ color: "var(--mut)", fontSize: "12.5px", lineHeight: 1.5, margin: 0 }}>
                  Progesterone increases resting energy expenditure (~120 kcal/day). Focus on controlled form, posture flows, magnesium-rich foods, and extra hydration.
                </p>
              </div>
            </div>
          )}
        </div>

        {claimError && (
          <div className="inline-notice" style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>
            {claimError}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "2px" }}>
          {!isPro && !trialClaimed ? (
            <button
              type="button"
              className="btn"
              onClick={handleClaim}
              disabled={claiming}
              style={{ width: "100%", justifyContent: "center" }}
            >
              {claiming ? "Activating..." : "Activate 7-Day Free Trial"}
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => {
                onClose();
                if (onStartWorkout) onStartWorkout();
              }}
              style={{ width: "100%", justifyContent: "center" }}
            >
              Start Guided Workout
            </button>
          )}

          <button
            type="button"
            className="btn gh sm"
            onClick={onClose}
            style={{ width: "100%", justifyContent: "center", border: "none", color: "var(--mut)" }}
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
