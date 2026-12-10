"use client";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { SKILLS, PROGRAMS, EXDB } from "@/data/db";
import AuthModal from "./AuthModal";

export default function ProModal({ isOpen, onClose, featureName }) {
  if (!isOpen) return null;
  return <ProModalInner onClose={onClose} featureName={featureName} />;
}

function ProModalInner({ onClose, featureName }) {
  const { user, isPro, trialClaimed, claimFreeTrial } = useAuth();
  const [selectedTier, setSelectedTier] = useState("annual");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [trialSuccess, setTrialSuccess] = useState(false);
  const [isClaimingTrial, setIsClaimingTrial] = useState(false);
  const [notice, setNotice] = useState(null); // { type: "info" | "error", text: string }

  const handleClaimTrial = async () => {
    setNotice(null);
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setIsClaimingTrial(true);
    try {
      await claimFreeTrial();
      setTrialSuccess(true);
      setTimeout(() => {
        setTrialSuccess(false);
        onClose();
      }, 1800);
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Unable to activate the 7-day trial right now."
      });
    } finally {
      setIsClaimingTrial(false);
    }
  };

  const handlePaidCheckout = () => {
    const planLabel = selectedTier === "annual" ? "Annual ($59.99/yr)" : "Monthly ($7.99/mo)";
    setNotice({
      type: "info",
      text: `Checkout Coming Soon: ${planLabel} billing via Stripe / Paddle is currently being finalized. ${
        !isPro && !trialClaimed
          ? "Start your free 7-day trial above to unlock full access today with no card required."
          : "You will be able to upgrade directly here as soon as live checkout opens."
      }`
    });
  };

  return (
    <>
      <div
        className="ov show"
        style={{ zIndex: 1220 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          className="sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pro-modal-title"
          style={{
            maxWidth: "480px",
            textAlign: "left"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "14px" }}>
            <div>
              <span className="kicker-text">FORGE HER · GODDESS PASS</span>
              <h3 id="pro-modal-title" style={{ fontSize: "22px", margin: "4px 0 4px", fontWeight: 700 }}>
                Unlock {featureName || "Full Sculpt Access"}
              </h3>
              <p className="mut sm" style={{ margin: 0 }}>
                Train every progression level, multi-week roadmap, and cloud-synced biomechanics tool.
              </p>
            </div>
            <button className="xbtn" onClick={onClose} aria-label="Close membership modal">
              ✕
            </button>
          </div>

          {trialSuccess ? (
            <div style={{ padding: "28px 12px", textAlign: "center" }}>
              <div className="kicker-text" style={{ color: "var(--ok)", marginBottom: "8px" }}>
                7-DAY FREE TRIAL ACTIVE
              </div>
              <h3 style={{ fontSize: "24px", color: "var(--tx)", margin: "0 0 8px" }}>
                Welcome to FORGE HER PRO
              </h3>
              <p className="mut sm" style={{ margin: 0 }}>
                All {SKILLS.length} sculpt ladders, {PROGRAMS.length} multi-week programs, and {EXDB.length} HD movement guides are now unlocked for 7 days.
              </p>
            </div>
          ) : (
            <>
              {/* Benefits List */}
              <ul className="clean-check-list" style={{ marginBottom: "16px" }}>
                <li>All {SKILLS.length} Sculpt Ladders through Level 6 mastery</li>
                <li>All {PROGRAMS.length} structured multi-week training programs</li>
                <li>{EXDB.length} HD slow-motion video guides with muscle activation maps</li>
                <li>Cross-device cloud sync and shareable Flex Cards</li>
              </ul>

              {/* Inline notice for Checkout Coming Soon or Trial Errors */}
              {notice && (
                <div
                  role={notice.type === "error" ? "alert" : "status"}
                  className={`inline-notice ${notice.type === "error" ? "inline-notice-err" : "inline-notice-info"}`}
                  style={{ marginBottom: "16px" }}
                >
                  <strong style={{ display: "block", marginBottom: "2px", fontSize: "12.5px" }}>
                    {notice.type === "error" ? "Could not activate trial" : "Checkout Coming Soon"}
                  </strong>
                  <span>{notice.text}</span>
                </div>
              )}

              {/* 7-Day Free Trial Card */}
              {!isPro && !trialClaimed && (
                <div className="trial-box" style={{ marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                    <b style={{ color: "var(--tx)", fontSize: "14px" }}>7-Day Free Trial</b>
                    <span className="meta-inline" style={{ color: "var(--acc)" }}>No card required</span>
                  </div>
                  <p className="mut sm" style={{ margin: "0 0 12px", fontSize: "12.5px", lineHeight: 1.45 }}>
                    Try every progression tree and program free for 7 full days.
                  </p>
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    disabled={isClaimingTrial}
                    onClick={handleClaimTrial}
                  >
                    {isClaimingTrial
                      ? "Activating 7-Day Trial..."
                      : user
                      ? "Start 7-Day Free Trial"
                      : "Sign Up for 7-Day Free Trial"}
                  </button>
                </div>
              )}

              {/* Planned Pricing Tiers (Checkout Coming Soon) */}
              <div style={{ marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span className="kicker-text" style={{ color: "var(--mut)" }}>PAID MEMBERSHIP PLANS</span>
                <span className="meta-inline" style={{ color: "var(--acc-gold)" }}>Checkout coming soon</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
                <button
                  type="button"
                  className={`tier-card ${selectedTier === "annual" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedTier("annual");
                    setNotice(null);
                  }}
                >
                  <span className="meta-inline" style={{ color: "var(--acc)" }}>Best Value · Save 38%</span>
                  <strong className="mono-num" style={{ display: "block", fontSize: "21px", marginTop: "4px", color: "var(--tx)" }}>
                    $59.99
                  </strong>
                  <span className="mut sm" style={{ fontSize: "11.5px" }}>per year ($4.99/mo)</span>
                </button>

                <button
                  type="button"
                  className={`tier-card ${selectedTier === "monthly" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedTier("monthly");
                    setNotice(null);
                  }}
                >
                  <span className="meta-inline">Flexible Monthly</span>
                  <strong className="mono-num" style={{ display: "block", fontSize: "21px", marginTop: "4px", color: "var(--tx)" }}>
                    $7.99
                  </strong>
                  <span className="mut sm" style={{ fontSize: "11.5px" }}>per month</span>
                </button>
              </div>

              <button
                type="button"
                className="btn gh"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={handlePaidCheckout}
              >
                Paid Checkout Coming Soon ({selectedTier === "annual" ? "$59.99/yr" : "$7.99/mo"})
              </button>

              <p className="mut sm" style={{ marginTop: "10px", fontSize: "11.5px", textAlign: "center" }}>
                Stripe & Paddle checkout are not live yet. Enjoy the 7-day free trial in the meantime.
              </p>
            </>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultMode="signup"
        subtitle="Create a free account to activate your 7-day FORGE HER trial pass."
      />
    </>
  );
}
