"use client";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import { EXDB } from "@/data/db";
import { buildWorkoutSteps } from "@/lib/fitnessLogic";
import { haptics } from "@/lib/haptics";
import {
  playHarmonicChime,
  playHalfwayChime,
  playRestChime,
  playVictoryChime,
  playTickCountdown
} from "@/lib/chimes";
import FlexCardModal from "@/components/FlexCardModal";

const EXERCISE_MEDIA = {
  vacuum: { img: "/reference/vacuum.jpg", video: "/videos/vacuum.mp4" },
  deadbug: { img: "/reference/deadbug.jpg", video: "/videos/deadbug.mp4" },
  hipdip: { img: "/reference/hipdip.jpg", video: "/videos/hipdip.mp4" },
  flutter: { img: "/reference/flutter.jpg", video: "/videos/flutter.mp4" },
  situp: { img: "/reference/situp.jpg", video: "/videos/situp.mp4" },
  birddog: { img: "/reference/birddog.jpg", video: "/videos/birddog.mp4" },
  russiantwist: { img: "/reference/russiantwist.jpg", video: "/videos/russiantwist.mp4" },
  plank: { img: "/reference/plank.jpg", video: "/videos/plank.mp4" },
  sidep: { img: "/reference/sidep.jpg", video: "/videos/sidep.mp4" },
  glutebridge: { img: "/reference/glutebridge.jpg", video: "/videos/glutebridge.mp4" },
  donkey: { img: "/reference/donkey.jpg", video: "/videos/donkey.mp4" },
  hydrant: { img: "/reference/hydrant.jpg", video: "/videos/hydrant.mp4" },
  clamshell: { img: "/reference/clamshell.jpg", video: "/videos/clamshell.mp4" },
  curtsy: { img: "/reference/curtsy.jpg", video: "/videos/curtsy.mp4" },
  frogpump: { img: "/reference/frogpump.jpg", video: "/videos/frogpump.mp4" },
  bulg: { img: "/reference/bulg.jpg", video: "/videos/bulg.mp4" },
  squat: { img: "/reference/squat.jpg", video: "/videos/squat.mp4" },
  calf: { img: "/reference/calf.jpg", video: "/videos/calf.mp4" },
  chestprayer: { img: "/reference/chestprayer.jpg", video: "/videos/chestprayer.mp4" },
  inclinepush: { img: "/reference/inclinepush.jpg", video: "/videos/inclinepush.mp4" },
  pushup: { img: "/reference/pushup.jpg", video: "/videos/pushup.mp4" },
  kneepush: { img: "/reference/kneepush.jpg", video: "/videos/kneepush.mp4" },
  tricepdip: { img: "/reference/tricepdip.jpg", video: "/videos/tricepdip.mp4" },
  shouldertap: { img: "/reference/shouldertap.jpg", video: "/videos/shouldertap.mp4" },
  pikepush: { img: "/reference/pikepush.jpg", video: "/videos/pikepush.mp4" },
  doorwayrow: { img: "/reference/doorwayrow.jpg", video: "/videos/doorwayrow.mp4" },
  flye: { img: "/reference/flye.jpg", video: "/videos/flye.mp4" },
  cobra: { img: "/reference/cobra.jpg", video: "/videos/cobra.mp4" },
  wallslide: { img: "/reference/wallslide.jpg", video: "/videos/wallslide.mp4" },
  superman: { img: "/reference/superman.jpg", video: "/videos/superman.mp4" },
  dog: { img: "/reference/dog.jpg", video: "/videos/dog.mp4" },
  default: { img: "/reference/pushup.jpg", video: "/videos/pushup.mp4" }
};

export default function WorkoutPlayer() {
  const { activeSession } = useFitness();
  if (!activeSession) return null;
  return (
    <WorkoutPlayerSession
      key={activeSession.id || activeSession.n}
      activeSession={activeSession}
    />
  );
}

function WorkoutPlayerSession({ activeSession }) {
  const { user } = useAuth();
  const { setActiveSession, addLog, getStreak, getSkillsPct } = useFitness();

  const steps = useMemo(() => buildWorkoutSteps(activeSession), [activeSession]);
  const initialDuration = steps[0]?.duration ?? 5;

  const [stepIdx, setStepIdx] = useState(0);
  const [timer, setTimer] = useState(initialDuration);
  const [isRunning, setIsRunning] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const [showFlexCard, setShowFlexCard] = useState(false);
  const [startTime] = useState(() => Date.now());
  const [completedMins, setCompletedMins] = useState(1);
  const [videoSlowMo, setVideoSlowMo] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [chimesEnabled, setChimesEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = localStorage.getItem("forge_chimes");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const videoRef = useRef(null);
  const timerRef = useRef(initialDuration);
  const stepIdxRef = useRef(0);
  const earnedXpRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);

  useEffect(() => {
    stepIdxRef.current = stepIdx;
  }, [stepIdx]);

  useEffect(() => {
    earnedXpRef.current = earnedXp;
  }, [earnedXp]);

  const toggleChimes = () => {
    setChimesEnabled((prev) => {
      const nextVal = !prev;
      try {
        localStorage.setItem("forge_chimes", String(nextVal));
      } catch {}
      if (nextVal) playHarmonicChime(true);
      return nextVal;
    });
  };

  const currentStep = steps[stepIdx];
  const currentEx = EXDB.find((e) => e.id === currentStep?.x) || {
    n: currentStep?.x || "Exercise",
    ms: "",
    cu: []
  };
  const media = EXERCISE_MEDIA[currentStep?.x] || EXERCISE_MEDIA.default;

  // Sync video playback speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = videoSlowMo ? 0.5 : 1.0;
    }
  }, [videoSlowMo, stepIdx, activeSession]);

  // Harmonic chime on step transition
  useEffect(() => {
    if (!activeSession || isDone || !currentStep) return;
    if (currentStep.type === "work") {
      playHarmonicChime(chimesEnabled);
    } else if (currentStep.type === "rest") {
      playRestChime(chimesEnabled);
    }
  }, [stepIdx, isDone, activeSession, currentStep, chimesEnabled]);

  const finishWorkout = useCallback(() => {
    if (finishedRef.current || !activeSession) return;
    finishedRef.current = true;
    setIsDone(true);
    setIsRunning(false);
    haptics.success();
    playVictoryChime(chimesEnabled);

    const mins = Math.max(1, Math.round((Date.now() - startTime) / 60000));
    setCompletedMins(mins);

    addLog({
      n: activeSession.n,
      cat: activeSession.cat || "tummy",
      min: mins,
      xp: earnedXpRef.current + 50
    });
  }, [activeSession, addLog, chimesEnabled, startTime]);

  const advanceStep = useCallback(() => {
    const idx = stepIdxRef.current;
    const step = steps[idx];
    if (step?.type === "work") {
      earnedXpRef.current += 15;
      setEarnedXp(earnedXpRef.current);
    }

    if (idx < steps.length - 1) {
      const nextIdx = idx + 1;
      const nextDur = steps[nextIdx].duration;
      stepIdxRef.current = nextIdx;
      timerRef.current = nextDur;
      setStepIdx(nextIdx);
      setTimer(nextDur);
      haptics.medium();
    } else {
      finishWorkout();
    }
  }, [steps, finishWorkout]);

  // StrictMode-safe countdown interval: side effects & transitions execute outside React state updaters
  useEffect(() => {
    if (!activeSession || isDone || !isRunning || !currentStep) return;

    const interval = setInterval(() => {
      const prev = timerRef.current;
      if (prev <= 1) {
        playTickCountdown(true, chimesEnabled);
        haptics.medium();
        advanceStep();
        return;
      }

      const nextVal = prev - 1;
      timerRef.current = nextVal;
      setTimer(nextVal);

      if (
        currentStep.type === "work" &&
        currentStep.duration >= 20 &&
        nextVal === Math.floor(currentStep.duration / 2)
      ) {
        playHalfwayChime(chimesEnabled);
      }

      if (nextVal <= 3 && nextVal >= 1) {
        playTickCountdown(false, chimesEnabled);
        haptics.countdown();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession, isDone, isRunning, currentStep, chimesEnabled, advanceStep]);

  if (!activeSession) return null;

  if (isDone) {
    const streakVal = getStreak ? getStreak() : 1;
    return (
      <div className="ov show" style={{ zIndex: 1100 }} role="dialog" aria-modal="true" aria-label="Session Complete">
        <div className="sheet" style={{ maxWidth: "460px", textAlign: "center", padding: "30px 22px" }}>
          <span className="kicker-text">SESSION COMPLETE</span>
          <h2 style={{ fontSize: "26px", margin: "6px 0 10px" }}>{activeSession.n}</h2>
          <p className="mut sm" style={{ marginBottom: "22px" }}>
            {user
              ? "Session logged and synced to your cloud profile."
              : "Session saved on this device. Sign in anytime to sync across devices."}
          </p>

          <div className="grid g3" style={{ marginBottom: "24px" }}>
            <div className="card" style={{ padding: "12px" }}>
              <span className="mut sm" style={{ fontSize: "11px" }}>TIME</span>
              <b className="mono-num" style={{ display: "block", fontSize: "18px", color: "var(--acc)", marginTop: "4px" }}>
                {completedMins}m
              </b>
            </div>
            <div className="card" style={{ padding: "12px" }}>
              <span className="mut sm" style={{ fontSize: "11px" }}>ENERGY</span>
              <b className="mono-num" style={{ display: "block", fontSize: "18px", color: "var(--ok)", marginTop: "4px" }}>
                +{earnedXp + 50} XP
              </b>
            </div>
            <div className="card" style={{ padding: "12px" }}>
              <span className="mut sm" style={{ fontSize: "11px" }}>STREAK</span>
              <b className="mono-num" style={{ display: "block", fontSize: "18px", color: "var(--warn)", marginTop: "4px" }}>
                {streakVal}d
              </b>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <button
              className="btn"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => setShowFlexCard(true)}
            >
              Share Flex Card
            </button>
            <button
              className="btn gh"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => setActiveSession(null)}
            >
              Back to Dashboard
            </button>
          </div>

          <FlexCardModal
            isOpen={showFlexCard}
            onClose={() => setShowFlexCard(false)}
            data={{
              title: activeSession.n,
              streak: streakVal,
              mins: completedMins,
              xp: earnedXp + 50,
              masteryPct: getSkillsPct ? getSkillsPct() : 0
            }}
          />
        </div>
      </div>
    );
  }

  const isWork = currentStep?.type === "work";
  const isPrep = currentStep?.type === "prep";
  const isRest = currentStep?.type === "rest";
  const progressPct = steps.length ? Math.round(((stepIdx + 1) / steps.length) * 100) : 0;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto"
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Guided workout: ${activeSession.n}`}
    >
      {/* Top Header Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          padding: "12px 18px",
          background: "rgba(12, 10, 15, 0.94)",
          borderBottom: "1px solid var(--ln)",
          backdropFilter: "blur(10px)"
        }}
      >
        <div style={{ minWidth: 0 }}>
          <span className="kicker-text" style={{ fontSize: "10px" }}>
            GUIDED SESSION · STEP {stepIdx + 1} / {steps.length}
          </span>
          <b style={{ display: "block", fontSize: "15.5px", color: "var(--tx)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {activeSession.n}
          </b>
        </div>
        <button
          type="button"
          className="xbtn"
          onClick={() => setShowQuitConfirm(true)}
          aria-label="Exit workout"
        >
          ✕
        </button>
      </div>

      {/* Slim Progress Bar */}
      <div style={{ height: "3px", width: "100%", background: "rgba(255,255,255,0.06)" }}>
        <div style={{ height: "100%", width: `${progressPct}%`, background: "var(--acc)", transition: "width 0.25s ease" }} />
      </div>

      {/* Main Player Container */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          maxWidth: "680px",
          width: "100%",
          margin: "0 auto",
          padding: "14px 14px 20px",
          gap: "12px"
        }}
      >
        {/* Demonstration Frame (No video-guard-shield) */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "clamp(185px, 28vh, 250px)",
            borderRadius: "14px",
            overflow: "hidden",
            background: "#08060b",
            border: "1px solid var(--ln)"
          }}
        >
          <video
            ref={videoRef}
            src={media.video}
            poster={media.img}
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block"
            }}
          />

          {/* Phase & Quick Controls Overlay */}
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              right: "10px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "6px"
            }}
          >
            <span
              style={{
                background: isWork ? "var(--acc)" : isRest ? "var(--ok)" : "var(--warn)",
                color: "#0c0a0f",
                padding: "4px 10px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "0.06em"
              }}
            >
              {isPrep ? "GET READY" : isWork ? "SCULPT & PERFORM" : "REST & RECOVER"}
            </span>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={toggleChimes}
                className="btn sm gh"
                style={{
                  fontSize: "11px",
                  padding: "4px 8px",
                  background: "rgba(12, 10, 15, 0.78)",
                  borderColor: chimesEnabled ? "var(--acc)" : "var(--ln)",
                  color: chimesEnabled ? "var(--acc)" : "var(--mut)"
                }}
              >
                {chimesEnabled ? "Chimes On" : "Muted"}
              </button>
              <button
                type="button"
                onClick={() => setShowPhotoModal(true)}
                className="btn sm gh"
                style={{ fontSize: "11px", padding: "4px 8px", background: "rgba(12, 10, 15, 0.78)" }}
              >
                Photo
              </button>
              <button
                type="button"
                onClick={() => setVideoSlowMo((v) => !v)}
                className="btn sm gh mono-num"
                style={{ fontSize: "11px", padding: "4px 8px", background: "rgba(12, 10, 15, 0.78)" }}
              >
                {videoSlowMo ? "0.5x" : "1.0x"}
              </button>
            </div>
          </div>
        </div>

        {/* Movement Header & Tabular Countdown */}
        <div
          className="card"
          style={{
            padding: "14px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px"
          }}
        >
          <div style={{ minWidth: 0 }}>
            <span className="mono-num mut sm" style={{ fontSize: "11px" }}>
              SET {currentStep?.setNum} OF {currentStep?.totalSets}
            </span>
            <h3 style={{ fontSize: "18px", margin: "2px 0", color: "var(--tx)" }}>
              {currentEx.n}
            </h3>
            <span className="mut sm" style={{ fontSize: "12px" }}>{currentEx.ms}</span>
          </div>

          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <b
              className="mono-num"
              style={{
                fontSize: "30px",
                color: isWork ? "var(--acc)" : isRest ? "var(--ok)" : "var(--warn)",
                display: "block",
                lineHeight: 1.05
              }}
            >
              {timer}s
            </b>
            <span className="mut sm" style={{ fontSize: "11.5px" }}>
              {currentStep?.label}
            </span>
          </div>
        </div>

        {/* Form Instructions */}
        {currentEx.cu && currentEx.cu.length > 0 && (
          <div
            style={{
              background: "rgba(244, 108, 162, 0.05)",
              border: "1px solid rgba(244, 108, 162, 0.2)",
              borderRadius: "12px",
              padding: "12px 14px"
            }}
          >
            <b style={{ color: "var(--acc)", fontSize: "11.5px", display: "block", marginBottom: "6px", letterSpacing: "0.06em" }}>
              FORM EXECUTION CUES
            </b>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "4px", fontSize: "12.5px", color: "var(--tx-dim)", margin: 0, padding: 0 }}>
              {currentEx.cu.map((c, idx) => (
                <li key={idx} style={{ display: "flex", gap: "6px", lineHeight: 1.4 }}>
                  <span style={{ color: "var(--acc)", fontWeight: 700 }}>✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Transport Controls */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr 1fr", gap: "8px", marginTop: "auto" }}>
          <button
            type="button"
            className="btn gh"
            onClick={() => {
              if (stepIdx > 0) {
                const prevIdx = stepIdx - 1;
                stepIdxRef.current = prevIdx;
                timerRef.current = steps[prevIdx].duration;
                setStepIdx(prevIdx);
                setTimer(steps[prevIdx].duration);
                haptics.light();
              }
            }}
            disabled={stepIdx === 0}
            style={{ justifyContent: "center" }}
          >
            Prev
          </button>

          <button
            type="button"
            className={isRunning ? "btn gh" : "btn"}
            style={{ justifyContent: "center" }}
            onClick={() => {
              setIsRunning((prev) => !prev);
              haptics.light();
            }}
          >
            {isRunning ? "Pause" : "Resume"}
          </button>

          <button
            type="button"
            className="btn gh"
            onClick={advanceStep}
            style={{ justifyContent: "center", borderColor: "var(--acc)", color: "var(--acc)" }}
          >
            Next →
          </button>
        </div>
      </div>

      {/* Reference Form Photo Modal */}
      {showPhotoModal && (
        <div className="ov show" onClick={() => setShowPhotoModal(false)} style={{ zIndex: 1300 }}>
          <div className="sheet" style={{ maxWidth: "540px", padding: "18px" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <span className="kicker-text" style={{ fontSize: "10px" }}>FORM REFERENCE</span>
                <h4 style={{ margin: "2px 0 0", fontSize: "17px" }}>{currentEx.n}</h4>
              </div>
              <button type="button" className="xbtn" onClick={() => setShowPhotoModal(false)} aria-label="Close reference photo">
                ✕
              </button>
            </div>
            <img
              src={media.img}
              alt={currentEx.n}
              style={{ width: "100%", height: "240px", objectFit: "cover", borderRadius: "12px", border: "1px solid var(--ln)", display: "block" }}
            />
            <p className="mut sm" style={{ marginTop: "10px", fontSize: "12.5px" }}>
              Target: {currentEx.ms || "Optimal execution posture"}
            </p>
          </div>
        </div>
      )}

      {/* Quit Confirmation Sheet */}
      {showQuitConfirm && (
        <div className="ov show" style={{ zIndex: 1200 }} onClick={() => setShowQuitConfirm(false)}>
          <div className="sheet" style={{ maxWidth: "380px", textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: "20px", marginBottom: "8px" }}>End Session Early?</h3>
            <p className="mut sm" style={{ marginBottom: "20px" }}>
              Unfinished sets will not be logged to your training history.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <button type="button" className="btn gh" style={{ justifyContent: "center" }} onClick={() => setShowQuitConfirm(false)}>
                Keep Going
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: "center", background: "var(--danger)", color: "#fff" }}
                onClick={() => {
                  setShowQuitConfirm(false);
                  setActiveSession(null);
                }}
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
