"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFitness } from "@/context/FitnessContext";
import { SKILLS, TESTS } from "@/data/db";
import AuthGate from "@/components/AuthGate";
import FlexCardModal from "@/components/FlexCardModal";
import Link from "next/link";

export default function ProfilePage() {
  const {
    user,
    logout,
    isPro,
    isAdmin,
    proPassInfo,
    openProModal,
    grantProPass,
    revokeProPass,
    fetchProPasses
  } = useAuth();

  const { logs, prs, skills, getStreak, getSkillsPct, showToast } = useFitness();

  const [showFlexCard, setShowFlexCard] = useState(false);

  // Admin Access Pass Form State
  const [grantEmail, setGrantEmail] = useState("");
  const [grantDuration, setGrantDuration] = useState("1week");
  const [grantNote, setGrantNote] = useState("");
  const [isGranting, setIsGranting] = useState(false);

  // Admin Pass List & Inline Two-Step Revoke State (no browser confirm)
  const [passes, setPasses] = useState([]);
  const [loadingPasses, setLoadingPasses] = useState(false);
  const [confirmRevokeId, setConfirmRevokeId] = useState(null);

  const loadPasses = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingPasses(true);
    try {
      const list = await fetchProPasses();
      setPasses(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPasses(false);
    }
  }, [isAdmin, fetchProPasses]);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    fetchProPasses()
      .then((list) => {
        if (active) setPasses(list);
      })
      .catch((e) => console.error(e));
    return () => {
      active = false;
    };
  }, [isAdmin, fetchProPasses]);

  const handleGrant = async (e) => {
    e.preventDefault();
    if (!grantEmail.trim()) {
      showToast("Please enter a valid email address.");
      return;
    }
    setIsGranting(true);
    try {
      await grantProPass(grantEmail, grantDuration, grantNote);
      showToast(`PRO pass granted to ${grantEmail}.`);
      setGrantEmail("");
      setGrantNote("");
      await loadPasses();
    } catch (err) {
      showToast(err.message || "Failed to grant pass.");
    } finally {
      setIsGranting(false);
    }
  };

  const handleRevoke = async (passId, email) => {
    try {
      await revokeProPass(passId);
      showToast(`Access revoked for ${email}.`);
      setConfirmRevokeId(null);
      await loadPasses();
    } catch {
      showToast("Failed to revoke pass.");
    }
  };

  const streak = getStreak();
  const masteryPct = getSkillsPct();
  const totalMins = logs.reduce((acc, s) => acc + (Number(s.min) || 0), 0);
  const hoursTrained = Math.floor(totalMins / 60);
  const minsRemaining = totalMins % 60;

  let totalLevels = 0;
  let conqueredCount = 0;
  SKILLS.forEach((s) => {
    totalLevels += s.lv.length;
    (skills[s.id] || []).forEach((v) => {
      if (v) conqueredCount++;
    });
  });

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Athlete";
  const userInitial = displayName.charAt(0).toUpperCase();
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Recently";

  const statusLabel = isAdmin
    ? "Creator / Admin"
    : proPassInfo?.valid
    ? `Goddess Pass (${proPassInfo.durationLabel})`
    : isPro
    ? "Goddess PRO"
    : "Free Athlete";

  return (
    <AuthGate
      title="Your ForgeHer Profile"
      subtitle="Sign in to sync your sculpt ladders, PR tests, and custom routines across all your devices."
    >
      <div className="vw active" id="v-profile">
        {/* Profile Header Card */}
        <div
          className="card"
          style={{
            marginBottom: "24px",
            background: "linear-gradient(135deg, rgba(244, 108, 162, 0.1) 0%, #141118 100%)",
            padding: "22px"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap", minWidth: 0 }}>
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  style={{ width: "68px", height: "68px", borderRadius: "50%", border: "2px solid var(--acc)", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--acc) 0%, var(--acc-gold) 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "26px",
                    fontWeight: 800,
                    color: "#0c0a0f",
                    fontFamily: "var(--font-display)"
                  }}
                >
                  {userInitial}
                </div>
              )}

              <div style={{ minWidth: 0 }}>
                <span className="kicker-text">{statusLabel}</span>
                <h1 style={{ fontSize: "24px", margin: "2px 0 0", color: "var(--tx)", wordBreak: "break-word" }}>
                  {displayName}
                </h1>
                <p className="mut sm" style={{ margin: "4px 0 0", fontSize: "13px", wordBreak: "break-word" }}>
                  {user?.email} · Member since {memberSince}
                </p>

                {proPassInfo?.valid && !proPassInfo.permanent && proPassInfo.expiresAt && (
                  <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--acc)" }}>
                    Active access until {new Date(proPassInfo.expiresAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                className="btn gh sm"
                style={{ borderColor: "var(--acc)", color: "var(--acc)" }}
                onClick={() => setShowFlexCard(true)}
              >
                Share Flex Card
              </button>
              {!isPro && !isAdmin && (
                <button
                  className="btn sm"
                  onClick={() => openProModal("All Sculpt Mastery Ladders")}
                >
                  Explore PRO
                </button>
              )}
              <button className="btn gh sm" onClick={() => logout()}>
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="sect" style={{ marginBottom: "14px" }}>
          <h2>Cloud-Synced Metrics</h2>
          <Link href="/progress" style={{ color: "var(--acc)", fontSize: "13px", fontWeight: 700 }}>
            Open Full Progress Log →
          </Link>
        </div>

        <div className="grid g4" style={{ marginBottom: "24px" }}>
          <div className="card" style={{ padding: "16px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Daily Streak</span>
            <b className="mono-num" style={{ fontSize: "24px", color: "var(--acc)", display: "block", marginTop: "4px" }}>{streak}</b>
          </div>

          <div className="card" style={{ padding: "16px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Sessions</span>
            <b className="mono-num" style={{ fontSize: "24px", color: "var(--tx)", display: "block", marginTop: "4px" }}>{logs.length}</b>
          </div>

          <div className="card" style={{ padding: "16px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Mat Time</span>
            <b className="mono-num" style={{ fontSize: "24px", color: "var(--acc-warm)", display: "block", marginTop: "4px" }}>
              {hoursTrained > 0 ? `${hoursTrained}h ${minsRemaining}m` : `${minsRemaining}m`}
            </b>
          </div>

          <div className="card" style={{ padding: "16px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Sculpt Mastery</span>
            <b className="mono-num" style={{ fontSize: "24px", color: "var(--ok)", display: "block", marginTop: "4px" }}>{masteryPct}%</b>
          </div>
        </div>

        {/* Milestones & PRs */}
        <div className="grid g2" style={{ marginBottom: "28px" }}>
          <div className="card" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "16px" }}>Sculpt Milestones ({SKILLS.length} Ladders)</h3>
              <Link href="/sculpt" style={{ color: "var(--acc)", fontSize: "12.5px", fontWeight: 700 }}>
                View Ladders →
              </Link>
            </div>
            <p className="mut sm" style={{ fontSize: "13px", marginBottom: "12px" }}>
              Conquered <b className="mono-num">{conqueredCount}</b> of <b className="mono-num">{totalLevels}</b> standards.
            </p>
            <div className="pb" style={{ height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
              <i style={{ width: `${masteryPct}%`, height: "100%", background: "var(--acc)", display: "block" }} />
            </div>
            <div style={{ marginTop: "14px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
              {SKILLS.map((s) => {
                const uL = skills[s.id] || [];
                const dC = uL.filter(Boolean).length;
                return (
                  <div key={s.id} style={{ background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
                    <span style={{ fontSize: "12.5px", fontWeight: 700, display: "block", color: "var(--tx)" }}>
                      {s.n.split("to")[0].split("&")[0].trim()}
                    </span>
                    <span className="mono-num mut sm" style={{ fontSize: "11px" }}>
                      Lv {dC} / {s.lv.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ padding: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "16px" }}>Personal Records ({TESTS.length} Tests)</h3>
              <Link href="/progress" style={{ color: "var(--acc)", fontSize: "12.5px", fontWeight: 700 }}>
                Log PR →
              </Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
              {TESTS.map((t) => {
                const history = prs[t.id] || [];
                const best = history.length ? Math.max(...history.map((h) => Number(h.v) || 0)) : null;
                return (
                  <div key={t.id} style={{ padding: "10px", background: "rgba(255,255,255,0.03)", borderRadius: "10px", border: "1px solid var(--ln)" }}>
                    <span className="mut sm" style={{ fontSize: "11px", display: "block" }}>{t.n}</span>
                    <b className="mono-num" style={{ fontSize: "17px", color: best ? "var(--acc)" : "var(--mut)" }}>
                      {best ? `${best} ${t.u}` : "No record"}
                    </b>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Creator / Admin Pass Manager */}
        {isAdmin && (
          <div
            className="card"
            style={{
              marginBottom: "28px",
              borderColor: "rgba(244, 201, 122, 0.35)",
              padding: "20px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
              <div>
                <span className="kicker-text" style={{ color: "var(--acc-gold)" }}>ADMIN TOOLS</span>
                <h3 style={{ margin: "2px 0 0", fontSize: "18px", color: "var(--tx)" }}>
                  Creator Access Pass Manager
                </h3>
                <p className="mut sm" style={{ margin: "4px 0 0", fontSize: "13px" }}>
                  Grant or revoke timed PRO access passes for beta testers and clients.
                </p>
              </div>
              <button
                className="btn gh sm"
                onClick={loadPasses}
                disabled={loadingPasses}
              >
                {loadingPasses ? "Refreshing..." : "Refresh Passes"}
              </button>
            </div>

            <form
              onSubmit={handleGrant}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "10px",
                alignItems: "end",
                marginBottom: "18px"
              }}
            >
              <div>
                <label htmlFor="admin-email" style={{ fontSize: "11.5px", color: "var(--mut)", display: "block", marginBottom: "4px" }}>
                  Recipient Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  className="inp"
                  placeholder="athlete@example.com"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="admin-duration" style={{ fontSize: "11.5px", color: "var(--mut)", display: "block", marginBottom: "4px" }}>
                  Duration
                </label>
                <select
                  id="admin-duration"
                  className="inp"
                  value={grantDuration}
                  onChange={(e) => setGrantDuration(e.target.value)}
                >
                  <option value="1week">1 Week (Beta Trial)</option>
                  <option value="1month">1 Month</option>
                  <option value="3months">3 Months</option>
                  <option value="1year">1 Year</option>
                  <option value="permanent">Permanent VIP</option>
                </select>
              </div>

              <div>
                <label htmlFor="admin-note" style={{ fontSize: "11.5px", color: "var(--mut)", display: "block", marginBottom: "4px" }}>
                  Note / Tag
                </label>
                <input
                  id="admin-note"
                  type="text"
                  className="inp"
                  placeholder="Beta tester, VIP..."
                  value={grantNote}
                  onChange={(e) => setGrantNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn sm" disabled={isGranting} style={{ height: "42px", justifyContent: "center" }}>
                {isGranting ? "Issuing..." : "Issue Pass"}
              </button>
            </form>

            {/* Issued Passes List with Inline Two-Step Revoke */}
            <div style={{ borderTop: "1px solid var(--ln)", paddingTop: "14px" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--mut)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Issued Passes ({passes.length})
              </div>

              {passes.length === 0 ? (
                <p className="mut sm">No passes issued yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {passes.map((p) => {
                    const isRevoked = p.status === "revoked";
                    const isConfirming = confirmRevokeId === p.id;
                    return (
                      <div
                        key={p.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid var(--ln)"
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--tx)", wordBreak: "break-word" }}>
                            {p.email}
                          </div>
                          <div className="meta-inline">
                            <span>{p.durationLabel || p.duration}</span>
                            <span>·</span>
                            <span style={{ color: isRevoked ? "var(--danger)" : "var(--ok)" }}>
                              {isRevoked ? "Revoked" : "Active"}
                            </span>
                            {p.note && (
                              <>
                                <span>·</span>
                                <span>{p.note}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {!isRevoked && (
                          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  className="btn sm"
                                  style={{ background: "var(--danger)", color: "#fff" }}
                                  onClick={() => handleRevoke(p.id, p.email)}
                                >
                                  Confirm Revoke
                                </button>
                                <button
                                  type="button"
                                  className="btn gh sm"
                                  onClick={() => setConfirmRevokeId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="btn gh sm"
                                onClick={() => setConfirmRevokeId(p.id)}
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 9:16 Flex Story Card Modal */}
        <FlexCardModal
          isOpen={showFlexCard}
          onClose={() => setShowFlexCard(false)}
          data={{
            athleteName: displayName,
            title: "Feminine Silhouette Master",
            streak,
            mins: totalMins,
            xp: Math.round(conqueredCount * 50),
            masteryPct
          }}
        />
      </div>
    </AuthGate>
  );
}
