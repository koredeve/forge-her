"use client";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useFitness } from "@/context/FitnessContext";
import { CATS, TESTS } from "@/data/db";
import { buildWeeklyActivity } from "@/lib/fitnessLogic";
import { haptics } from "@/lib/haptics";

export default function ProgressPage() {
  const { user, openAuthModal } = useAuth();
  const {
    logs,
    prs,
    addLog,
    deleteLog,
    addPR,
    clearAllLogs,
    getStreak,
    getSkillsPct
  } = useFitness();

  // Quick manual log form
  const [sessionName, setSessionName] = useState("");
  const [sessionCat, setSessionCat] = useState("tummy");
  const [sessionMins, setSessionMins] = useState(20);
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logError, setLogError] = useState("");

  // PR inline inputs keyed by test.id
  const [prInputs, setPrInputs] = useState({});

  // Two-step inline confirmation state (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const weeklyActivity = useMemo(() => buildWeeklyActivity(logs), [logs]);
  const maxDayMins = useMemo(
    () => Math.max(20, ...weeklyActivity.map((d) => d.mins)),
    [weeklyActivity]
  );

  const streak = getStreak();
  const masteryPct = getSkillsPct();
  const totalMins = logs.reduce((acc, s) => acc + (Number(s.min) || 0), 0);
  const weeklySessions = weeklyActivity.reduce((acc, d) => acc + d.sessions, 0);
  const weeklyMins = weeklyActivity.reduce((acc, d) => acc + d.mins, 0);

  const handleQuickLog = async (e) => {
    e.preventDefault();
    const trimmed = sessionName.trim();
    if (!trimmed) {
      setLogError("Enter a session name to log.");
      return;
    }
    const minsNum = Number(sessionMins);
    if (!Number.isFinite(minsNum) || minsNum < 1 || minsNum > 240) {
      setLogError("Duration must be between 1 and 240 minutes.");
      return;
    }

    setLogError("");
    haptics.success();
    await addLog({
      n: trimmed,
      cat: sessionCat,
      min: Math.round(minsNum),
      d: sessionDate || new Date().toISOString().slice(0, 10)
    });
    setSessionName("");
  };

  const handleLogPR = async (testId) => {
    const raw = prInputs[testId];
    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    haptics.success();
    await addPR(testId, numeric);
    setPrInputs((prev) => ({ ...prev, [testId]: "" }));
  };

  return (
    <div className="vw active" id="v-progress">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
        <div>
          <span className="kicker-text">PERFORMANCE & CONSISTENCY</span>
          <h1 className="pg" style={{ margin: "4px 0 6px" }}>
            Sculpt <em>Progress</em>
          </h1>
          <p className="sub" style={{ maxWidth: "600px", marginBottom: 0 }}>
            Track your 7-day training volume, log all {TESTS.length} benchmark PR max tests, and review completed sessions.
          </p>
        </div>

        {!user && (
          <button
            className="btn gh sm"
            onClick={() => openAuthModal("Sign in to sync your PRs and training history across devices.", "signup")}
          >
            Sync to Cloud
          </button>
        )}
      </div>

      {!user && (
        <div className="inline-notice" style={{ marginBottom: "20px" }}>
          <span>
            Guest mode active: your PR records and sessions are saved automatically on this device. Sign in anytime to back up to the cloud.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid g4" style={{ marginBottom: "24px" }}>
        <div className="card" style={{ padding: "16px" }}>
          <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Active Streak
          </span>
          <div className="mono-num" style={{ fontSize: "26px", fontWeight: 800, color: "var(--acc)", marginTop: "4px" }}>
            {streak} {streak === 1 ? "day" : "days"}
          </div>
        </div>

        <div className="card" style={{ padding: "16px" }}>
          <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Last 7 Days
          </span>
          <div className="mono-num" style={{ fontSize: "26px", fontWeight: 800, color: "var(--tx)", marginTop: "4px" }}>
            {weeklySessions} <span style={{ fontSize: "13px", color: "var(--mut)", fontWeight: 600 }}>({weeklyMins}m)</span>
          </div>
        </div>

        <div className="card" style={{ padding: "16px" }}>
          <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Total Mat Time
          </span>
          <div className="mono-num" style={{ fontSize: "26px", fontWeight: 800, color: "var(--acc-warm)", marginTop: "4px" }}>
            {totalMins}m
          </div>
        </div>

        <div className="card" style={{ padding: "16px" }}>
          <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Sculpt Mastery
          </span>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: "4px" }}>
            <span className="mono-num" style={{ fontSize: "26px", fontWeight: 800, color: "var(--ok)" }}>
              {masteryPct}%
            </span>
            <Link href="/sculpt" style={{ fontSize: "12px", color: "var(--acc)", fontWeight: 700 }}>
              Ladders →
            </Link>
          </div>
        </div>
      </div>

      {/* 7-Day Activity Bar Chart + Quick Log */}
      <div className="grid g2" style={{ marginBottom: "28px" }}>
        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "16px" }}>
            <div>
              <h2 style={{ fontSize: "17px", margin: 0 }}>7-Day Training Rhythm</h2>
              <span className="mut sm">Minutes logged per day</span>
            </div>
            <span className="mono-num" style={{ fontSize: "12.5px", color: "var(--acc)", fontWeight: 700 }}>
              {weeklyMins} min total
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              gap: "8px",
              alignItems: "end",
              height: "152px",
              paddingTop: "12px"
            }}
          >
            {weeklyActivity.map((day) => {
              const barPct = day.mins > 0 ? Math.max(14, Math.round((day.mins / maxDayMins) * 100)) : 6;
              return (
                <div
                  key={day.date}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    height: "100%",
                    justifyContent: "flex-end",
                    gap: "6px"
                  }}
                >
                  <span className="mono-num" style={{ fontSize: "10.5px", color: day.mins > 0 ? "var(--tx)" : "var(--mut)" }}>
                    {day.mins > 0 ? `${day.mins}m` : "–"}
                  </span>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: "34px",
                      height: "96px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.04)",
                      display: "flex",
                      alignItems: "flex-end",
                      overflow: "hidden",
                      border: "1px solid var(--ln)"
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: `${barPct}%`,
                        background: day.mins > 0 ? "linear-gradient(180deg, var(--acc) 0%, #d94c84 100%)" : "rgba(255,255,255,0.06)",
                        borderRadius: "6px 6px 0 0",
                        transition: "height 0.25s ease"
                      }}
                    />
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--mut)", fontWeight: 600 }}>
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Log Session Form */}
        <div className="card" style={{ padding: "20px" }}>
          <h2 style={{ fontSize: "17px", margin: "0 0 4px" }}>Quick Log Session</h2>
          <p className="mut sm" style={{ marginBottom: "14px" }}>
            Record an off-app walk, Pilates class, or mat session to keep your streak accurate.
          </p>

          <form onSubmit={handleQuickLog} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div>
              <label htmlFor="session-name" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", marginBottom: "4px", fontWeight: 600 }}>
                Session Name
              </label>
              <input
                id="session-name"
                type="text"
                className="inp"
                placeholder="e.g. Morning Vacuum & Glute Burn"
                value={sessionName}
                onChange={(e) => {
                  setSessionName(e.target.value);
                  if (logError) setLogError("");
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 1fr", gap: "8px" }}>
              <div>
                <label htmlFor="session-cat" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", marginBottom: "4px", fontWeight: 600 }}>
                  Focus
                </label>
                <select
                  id="session-cat"
                  className="inp"
                  value={sessionCat}
                  onChange={(e) => setSessionCat(e.target.value)}
                >
                  {Object.entries(CATS).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.n}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="session-mins" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", marginBottom: "4px", fontWeight: 600 }}>
                  Minutes
                </label>
                <input
                  id="session-mins"
                  type="number"
                  min={1}
                  max={240}
                  className="inp mono-num"
                  value={sessionMins}
                  onChange={(e) => setSessionMins(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="session-date" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", marginBottom: "4px", fontWeight: 600 }}>
                  Date
                </label>
                <input
                  id="session-date"
                  type="date"
                  className="inp"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </div>
            </div>

            {logError && (
              <p style={{ fontSize: "12px", color: "var(--danger)", margin: 0 }}>{logError}</p>
            )}

            <button type="submit" className="btn" style={{ justifyContent: "center", marginTop: "4px" }}>
              Save Training Session
            </button>
          </form>
        </div>
      </div>

      {/* 5 Benchmark PR Max Tests */}
      <div className="sect" style={{ marginBottom: "14px" }}>
        <h2>Personal Record Benchmarks ({TESTS.length} Tests)</h2>
        <span className="mut sm">Test every 2–3 weeks to measure strength & core gains</span>
      </div>

      <div className="grid g3" style={{ marginBottom: "30px" }}>
        {TESTS.map((test) => {
          const history = prs[test.id] || [];
          const best = history.length ? Math.max(...history.map((h) => Number(h.v) || 0)) : null;
          const latest = history.length ? history[history.length - 1] : null;
          const prev = history.length >= 2 ? history[history.length - 2] : null;
          const delta = latest && prev ? Number(latest.v) - Number(prev.v) : null;
          const val = prInputs[test.id] ?? "";

          return (
            <div key={test.id} className="card" style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div>
                <span style={{ fontSize: "11px", color: "var(--mut)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Benchmark · {test.u}
                </span>
                <h3 style={{ fontSize: "15.5px", margin: "2px 0 0" }}>{test.n}</h3>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "8px" }}>
                <div className="mono-num" style={{ fontSize: "26px", fontWeight: 800, color: best ? "var(--acc)" : "var(--mut)" }}>
                  {best !== null ? `${best} ${test.u}` : "—"}
                </div>
                {delta !== null && (
                  <span
                    className="mono-num"
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      color: delta >= 0 ? "var(--ok)" : "var(--danger)"
                    }}
                  >
                    {delta >= 0 ? `+${delta}` : delta} {test.u} vs prev
                  </span>
                )}
              </div>

              <div className="mut sm" style={{ fontSize: "11.5px" }}>
                {history.length === 0
                  ? "No attempts logged yet."
                  : `${history.length} ${history.length === 1 ? "entry" : "entries"} · Last logged ${latest?.d}`}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLogPR(test.id);
                }}
                style={{ display: "flex", gap: "6px", marginTop: "auto" }}
              >
                <input
                  type="number"
                  min={1}
                  step="any"
                  className="inp mono-num"
                  aria-label={`Log new ${test.n} in ${test.u}`}
                  placeholder={`New (${test.u})`}
                  value={val}
                  onChange={(e) => setPrInputs((prevMap) => ({ ...prevMap, [test.id]: e.target.value }))}
                  style={{ flex: 1, minWidth: 0, padding: "8px 10px" }}
                />
                <button
                  type="submit"
                  className="btn sm"
                  disabled={!val || Number(val) <= 0}
                  style={{ flexShrink: 0 }}
                >
                  Log PR
                </button>
              </form>
            </div>
          );
        })}
      </div>

      {/* Training History List */}
      <div className="sect" style={{ marginBottom: "14px" }}>
        <h2>Training Session History ({logs.length})</h2>
        {logs.length > 0 && (
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {confirmResetAll ? (
              <>
                <button
                  className="btn sm"
                  style={{ background: "var(--danger)", color: "#fff" }}
                  onClick={async () => {
                    await clearAllLogs();
                    setConfirmResetAll(false);
                  }}
                >
                  Confirm Reset All
                </button>
                <button className="btn gh sm" onClick={() => setConfirmResetAll(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="btn gh sm" onClick={() => setConfirmResetAll(true)}>
                Reset All History
              </button>
            )}
          </div>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="card" style={{ padding: "26px", textAlign: "center" }}>
          <p className="mut" style={{ marginBottom: "12px" }}>
            No sessions recorded yet. Start a guided workout or log a quick session above.
          </p>
          <Link href="/programs" className="btn sm">
            Browse Guided Workouts
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: "6px 16px" }}>
          {logs.map((entry, idx) => {
            const entryKey = entry.id || `${entry.d}_${idx}`;
            const catInfo = CATS[entry.cat];
            const isConfirming = confirmDeleteId === entryKey;

            return (
              <div
                key={entryKey}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  padding: "12px 0",
                  borderBottom: idx < logs.length - 1 ? "1px solid var(--ln)" : "none"
                }}
              >
                <div style={{ minWidth: 0, flex: "1 1 200px" }}>
                  <div style={{ fontWeight: 700, color: "var(--tx)", fontSize: "14.5px" }}>{entry.n}</div>
                  <div className="meta-inline" style={{ marginTop: "2px" }}>
                    <span className="mono-num">{entry.d}</span>
                    <span>·</span>
                    <span style={{ color: catInfo?.c || "var(--acc)" }}>{catInfo?.n || "Sculpt"}</span>
                    <span>·</span>
                    <span className="mono-num">{entry.min} min</span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexShrink: 0 }}>
                  {isConfirming ? (
                    <>
                      <button
                        className="btn sm"
                        style={{ background: "var(--danger)", color: "#fff" }}
                        onClick={async () => {
                          await deleteLog(entry.id || idx);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Confirm Remove
                      </button>
                      <button className="btn gh sm" onClick={() => setConfirmDeleteId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn gh sm"
                      onClick={() => setConfirmDeleteId(entryKey)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
