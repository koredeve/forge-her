"use client";
import React, { useEffect } from "react";
import { CATS, EXDB } from "@/data/db";
import ExerciseVideoPlayer from "./ExerciseVideoPlayer";
import MuscleActivationMap from "./MuscleActivationMap";

function findRelatedExercise(label, currentId) {
  if (!label) return null;
  const clean = label.toLowerCase();
  return (
    EXDB.find((e) => e.id !== currentId && e.n.toLowerCase() === clean) ||
    EXDB.find((e) => e.id !== currentId && (clean.includes(e.n.toLowerCase()) || e.n.toLowerCase().includes(clean.split("(")[0].trim()))) ||
    null
  );
}

export default function ExerciseModal({ exercise, onClose, onSelectExercise }) {
  useEffect(() => {
    if (!exercise) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const regObj = findRelatedExercise(exercise.reg, exercise.id);
  const progObj = findRelatedExercise(exercise.prog, exercise.id);
  const catInfo = CATS[exercise.cat];

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="ov show" onClick={handleBackdropClick} style={{ zIndex: 1250 }} role="dialog" aria-modal="true" aria-label={exercise.n}>
      <div className="sheet" style={{ maxWidth: "660px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div style={{ minWidth: 0 }}>
            <div className="meta-inline" style={{ marginBottom: "4px" }}>
              <span style={{ color: catInfo?.c || "var(--acc)", fontWeight: 700 }}>{catInfo?.n}</span>
              <span>·</span>
              <span>Level {exercise.lv}</span>
              <span>·</span>
              <span>{exercise.eq}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: "22px", color: "var(--tx)" }}>
              {exercise.n}
            </h3>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close movement guide">
            ✕
          </button>
        </div>

        <p style={{ fontSize: "13.5px", lineHeight: 1.55, color: "var(--tx-dim)", marginTop: "8px" }}>
          {exercise.d}
        </p>

        {/* Video / Reference Photo Player */}
        <ExerciseVideoPlayer
          exerciseId={exercise.id}
          exerciseName={exercise.n}
        />

        {/* Accurate Front & Back Muscle Activation Map */}
        <MuscleActivationMap exerciseId={exercise.id} />

        {/* Execution Cues & Mistakes */}
        <div className="grid g2" style={{ marginTop: "16px", gap: "12px" }}>
          <div style={{ background: "rgba(70, 211, 154, 0.05)", border: "1px solid rgba(70, 211, 154, 0.2)", borderRadius: "12px", padding: "12px 14px" }}>
            <b style={{ fontSize: "12.5px", color: "var(--ok)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Form Execution Cues
            </b>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", margin: 0, padding: 0 }}>
              {exercise.cu?.map((c, i) => (
                <li key={i} style={{ fontSize: "13px", color: "var(--tx-dim)", display: "flex", gap: "6px", lineHeight: 1.45 }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }}>✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ background: "rgba(255, 117, 134, 0.05)", border: "1px solid rgba(255, 117, 134, 0.2)", borderRadius: "12px", padding: "12px 14px" }}>
            <b style={{ fontSize: "12.5px", color: "var(--danger)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Mistakes to Avoid
            </b>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", margin: 0, padding: 0 }}>
              {exercise.bd?.map((c, i) => (
                <li key={i} style={{ fontSize: "13px", color: "var(--tx-dim)", display: "flex", gap: "6px", lineHeight: 1.45 }}>
                  <span style={{ color: "var(--danger)", fontWeight: 700 }}>×</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Progression Roadmap */}
        <div style={{ marginTop: "14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div style={{ background: "rgba(255,255,255,0.03)", padding: "11px 13px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
            <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block", letterSpacing: "0.06em" }}>
              REGRESSION (EASIER)
            </span>
            {regObj && onSelectExercise ? (
              <button
                type="button"
                onClick={() => onSelectExercise(regObj)}
                style={{ fontSize: "13px", color: "var(--acc)", fontWeight: 700, textAlign: "left", marginTop: "3px" }}
              >
                {exercise.reg} →
              </button>
            ) : (
              <span style={{ fontSize: "13px", color: "var(--tx)", fontWeight: 600, display: "block", marginTop: "3px" }}>
                {exercise.reg}
              </span>
            )}
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", padding: "11px 13px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
            <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block", letterSpacing: "0.06em" }}>
              PROGRESSION (HARDER)
            </span>
            {progObj && onSelectExercise ? (
              <button
                type="button"
                onClick={() => onSelectExercise(progObj)}
                style={{ fontSize: "13px", color: "var(--acc)", fontWeight: 700, textAlign: "left", marginTop: "3px" }}
              >
                {exercise.prog} →
              </button>
            ) : (
              <span style={{ fontSize: "13px", color: "var(--tx)", fontWeight: 600, display: "block", marginTop: "3px" }}>
                {exercise.prog}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
