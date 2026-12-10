"use client";
import React, { useState, useEffect, useRef } from "react";
import { useFitness } from "@/context/FitnessContext";
import { haptics } from "@/lib/haptics";
import { createTimerState, tickTimerState } from "@/lib/fitnessLogic";

const PRESETS = [
  { id: "vacuum", name: "TVA Vacuum", detail: "20s / 15s × 4", work: 20, rest: 15, rounds: 4 },
  { id: "glute", name: "Glute Burn", detail: "45s / 15s × 6", work: 45, rest: 15, rounds: 6 },
  { id: "tabata", name: "Tabata Sculpt", detail: "20s / 10s × 8", work: 20, rest: 10, rounds: 8 },
  { id: "tone", name: "Lean Tone", detail: "40s / 20s × 8", work: 40, rest: 20, rounds: 8 }
];

function formatClock(sec) {
  const safe = Math.max(0, Math.round(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
}

export default function TimerPage() {
  const { playBeep, sound, setSound } = useFitness();

  const [workSec, setWorkSec] = useState(25);
  const [restSec, setRestSec] = useState(15);
  const [rounds, setRounds] = useState(6);
  const [activePreset, setActivePreset] = useState(null);

  const [timerState, setTimerState] = useState(() => createTimerState(25, 15, 6));
  const stateRef = useRef(timerState);

  useEffect(() => {
    stateRef.current = timerState;
  }, [timerState]);

  const isRunning = (timerState.phase === "WORK" || timerState.phase === "REST") && !timerState.isPaused;
  const isActive = timerState.phase === "WORK" || timerState.phase === "REST";

  // StrictMode-safe interval: reads stateRef and fires audio/haptics once outside React state updaters
  useEffect(() => {
    if (!isRunning) return;

    const id = setInterval(() => {
      const { nextState, event } = tickTimerState(stateRef.current);
      stateRef.current = nextState;
      setTimerState(nextState);

      if (event === "countdown") {
        playBeep(660, 0.08);
        haptics.countdown();
      } else if (event === "toRest") {
        playBeep(440, 0.22);
        haptics.light();
      } else if (event === "toWork") {
        playBeep(880, 0.22);
        haptics.medium();
      } else if (event === "done") {
        playBeep(1180, 0.38);
        haptics.success();
      }
    }, 1000);

    return () => clearInterval(id);
  }, [isRunning, playBeep]);

  const handleStart = () => {
    haptics.medium();
    const fresh = {
      ...createTimerState(workSec, restSec, rounds),
      phase: "WORK",
      isPaused: false
    };
    stateRef.current = fresh;
    setTimerState(fresh);
    playBeep(880, 0.2);
  };

  const handlePauseResume = () => {
    haptics.light();
    const next = {
      ...stateRef.current,
      isPaused: !stateRef.current.isPaused
    };
    stateRef.current = next;
    setTimerState(next);
  };

  const handleReset = () => {
    haptics.light();
    const idle = createTimerState(workSec, restSec, rounds);
    stateRef.current = idle;
    setTimerState(idle);
  };

  const applyPreset = (preset) => {
    haptics.light();
    setActivePreset(preset.id);
    setWorkSec(preset.work);
    setRestSec(preset.rest);
    setRounds(preset.rounds);
    const idle = createTimerState(preset.work, preset.rest, preset.rounds);
    stateRef.current = idle;
    setTimerState(idle);
  };

  const handleWorkChange = (val) => {
    const clean = Math.max(5, Math.min(600, parseInt(val, 10) || 5));
    setActivePreset(null);
    setWorkSec(clean);
    if (!isActive) {
      const idle = createTimerState(clean, restSec, rounds);
      stateRef.current = idle;
      setTimerState(idle);
    }
  };

  const handleRestChange = (val) => {
    const clean = Math.max(0, Math.min(300, parseInt(val, 10) || 0));
    setActivePreset(null);
    setRestSec(clean);
    if (!isActive) {
      const idle = createTimerState(workSec, clean, rounds);
      stateRef.current = idle;
      setTimerState(idle);
    }
  };

  const handleRoundsChange = (val) => {
    const clean = Math.max(1, Math.min(50, parseInt(val, 10) || 1));
    setActivePreset(null);
    setRounds(clean);
    if (!isActive) {
      const idle = createTimerState(workSec, restSec, clean);
      stateRef.current = idle;
      setTimerState(idle);
    }
  };

  const totalPlanSec = rounds * workSec + Math.max(0, rounds - 1) * restSec;
  const phaseDenom =
    timerState.phase === "REST"
      ? Math.max(1, timerState.restSec)
      : Math.max(1, timerState.workSec);
  const progressRatio =
    timerState.phase === "IDLE"
      ? 1
      : timerState.phase === "DONE"
      ? 0
      : Math.max(0, Math.min(1, timerState.timeLeft / phaseDenom));
  const strokeDashoffset = 628 * (1 - progressRatio);

  const ringColor =
    timerState.phase === "REST"
      ? "var(--ok)"
      : timerState.phase === "DONE"
      ? "var(--acc-gold)"
      : timerState.isPaused
      ? "var(--warn)"
      : "var(--acc)";

  const phaseLabel =
    timerState.phase === "IDLE"
      ? "READY"
      : timerState.phase === "DONE"
      ? "COMPLETE"
      : timerState.isPaused
      ? `${timerState.phase} · PAUSED`
      : timerState.phase;

  return (
    <div className="vw active" id="v-timer">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <div>
          <span className="kicker-text">PRECISION INTERVAL CADENCE</span>
          <h1 className="pg" style={{ margin: "4px 0 6px" }}>
            Sculpt <em>Timer</em>
          </h1>
          <p className="sub" style={{ maxWidth: "560px", marginBottom: 0 }}>
            TVA vacuums, glute burn intervals, and metabolic sculpt circuits with acoustic beeps, haptics, and instant pause/resume.
          </p>
        </div>

        <button
          className="btn gh sm"
          onClick={() => setSound(!sound)}
          aria-pressed={sound}
        >
          {sound ? "Audio Cues: On" : "Audio Cues: Muted"}
        </button>
      </div>

      <div className="tgrid">
        {/* Controls Column */}
        <div className="card" style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
            <h2 style={{ fontSize: "17px", margin: 0 }}>Cadence Settings</h2>
            <span className="mono-num mut sm">Total: {formatClock(totalPlanSec)}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="tf">
              <label htmlFor="timer-work">Work (seconds)</label>
              <input
                id="timer-work"
                type="number"
                min={5}
                max={600}
                className="mono-num"
                value={workSec}
                onChange={(e) => handleWorkChange(e.target.value)}
                disabled={isActive}
              />
            </div>

            <div className="tf">
              <label htmlFor="timer-rest">Rest (seconds)</label>
              <input
                id="timer-rest"
                type="number"
                min={0}
                max={300}
                className="mono-num"
                value={restSec}
                onChange={(e) => handleRestChange(e.target.value)}
                disabled={isActive}
              />
            </div>

            <div className="tf">
              <label htmlFor="timer-rounds">Total Rounds</label>
              <input
                id="timer-rounds"
                type="number"
                min={1}
                max={50}
                className="mono-num"
                value={rounds}
                onChange={(e) => handleRoundsChange(e.target.value)}
                disabled={isActive}
              />
            </div>
          </div>

          {/* Primary Controls */}
          <div style={{ marginTop: "18px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {!isActive ? (
              <button
                className="btn"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={handleStart}
              >
                {timerState.phase === "DONE" ? "Restart Timer" : "Start Timer"}
              </button>
            ) : (
              <>
                <button
                  className="btn"
                  style={{ flex: 1.4, justifyContent: "center" }}
                  onClick={handlePauseResume}
                >
                  {timerState.isPaused ? "Resume" : "Pause"}
                </button>
                <button
                  className="btn gh"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={handleReset}
                >
                  Reset
                </button>
              </>
            )}
          </div>

          {/* Presets */}
          <div style={{ marginTop: "22px", paddingTop: "16px", borderTop: "1px solid var(--ln)" }}>
            <span className="mut sm" style={{ display: "block", marginBottom: "10px", fontWeight: 600 }}>
              Quick Presets
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {PRESETS.map((preset) => {
                const selected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    style={{
                      textAlign: "left",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: selected ? "1px solid var(--acc)" : "1px solid var(--ln)",
                      background: selected ? "rgba(244, 108, 162, 0.1)" : "rgba(255,255,255,0.02)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "2px",
                      transition: "border-color 0.15s ease"
                    }}
                  >
                    <span style={{ fontSize: "13px", fontWeight: 700, color: selected ? "var(--acc)" : "var(--tx)" }}>
                      {preset.name}
                    </span>
                    <span className="mono-num mut" style={{ fontSize: "11px" }}>
                      {preset.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clock Ring Column */}
        <div
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "340px",
            padding: "24px",
            background: "linear-gradient(180deg, #18131d 0%, #110e15 100%)"
          }}
        >
          <div className="ring">
            <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="100" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="11" fill="none" />
              <circle
                cx="120"
                cy="120"
                r="100"
                stroke={ringColor}
                strokeWidth="11"
                fill="none"
                strokeDasharray="628"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.25s linear, stroke 0.2s ease" }}
              />
            </svg>

            <div className="cin">
              <span
                className="ph"
                style={{
                  fontSize: "11.5px",
                  fontWeight: 800,
                  color: ringColor,
                  letterSpacing: "0.14em"
                }}
              >
                {phaseLabel}
              </span>
              <b className="mono-num" style={{ fontSize: "52px", color: "var(--tx)", lineHeight: 1.05, margin: "4px 0" }}>
                {timerState.phase === "IDLE" ? workSec : timerState.timeLeft}
              </b>
              <span className="mono-num mut sm" style={{ fontSize: "12px" }}>
                {timerState.phase === "IDLE"
                  ? "Tap Start"
                  : timerState.phase === "DONE"
                  ? `${rounds} rounds done`
                  : `Round ${timerState.round} / ${timerState.rounds}`}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: "20px",
              display: "flex",
              gap: "20px",
              fontSize: "12px",
              color: "var(--mut)"
            }}
          >
            <span>
              Elapsed: <strong className="mono-num" style={{ color: "var(--tx)" }}>{formatClock(timerState.totalElapsed)}</strong>
            </span>
            <span>
              Cadence: <strong className="mono-num" style={{ color: "var(--tx)" }}>{workSec}s / {restSec}s</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
