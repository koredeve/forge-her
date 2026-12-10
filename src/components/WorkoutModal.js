"use client";
import React, { useEffect, useRef } from "react";
import { CATS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { parseHoldSeconds, formatWorkLabel } from "@/lib/fitnessLogic";

export default function WorkoutModal({ workout, onClose }) {
  const { startWorkout } = useFitness();
  const openTimeRef = useRef(0);

  useEffect(() => {
    if (!workout) return;
    openTimeRef.current = Date.now();
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [workout, onClose]);

  if (!workout) return null;

  const catInfo = CATS[workout.cat];

  const handleStart = () => {
    startWorkout(workout);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (Date.now() - openTimeRef.current < 250) return;
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="ov show" onClick={handleBackdropClick} role="dialog" aria-modal="true" aria-label={workout.n}>
      <div className="sheet" style={{ maxWidth: "560px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div style={{ minWidth: 0 }}>
            <div className="meta-inline" style={{ marginBottom: "4px" }}>
              <span style={{ color: catInfo?.c || "var(--acc)", fontWeight: 700 }}>{catInfo?.n}</span>
              <span>·</span>
              <span>Level {workout.lv}</span>
              <span>·</span>
              <span className="mono-num">~{workout.mins} min</span>
            </div>
            <h3 style={{ fontSize: "22px", margin: 0, color: "var(--tx)", wordBreak: "break-word" }}>
              {workout.n}
            </h3>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close workout preview">
            ✕
          </button>
        </div>

        <p className="mut sm" style={{ margin: "6px 0 14px", fontSize: "13px" }}>
          {workout.tag}
        </p>

        <ul className="rl" style={{ margin: "10px 0" }}>
          {(workout.ex || []).map((item, i) => {
            const exObj = EXDB.find((ex) => ex.id === item.x) || { n: item.x };
            const parsedSec = item.sec != null ? parseHoldSeconds(item.sec) : null;
            const workLabel = formatWorkLabel(item, parsedSec);
            const restSec = parseHoldSeconds(item.rest) ?? 30;

            return (
              <li
                key={`${item.x}_${i}`}
                style={{
                  padding: "10px 0",
                  borderBottom: "1px dashed var(--ln)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap"
                }}
              >
                <b style={{ fontSize: "13.5px", color: "var(--tx)", flex: "1 1 140px" }}>
                  {exObj.n}
                </b>
                <span className="mono-num mut sm" style={{ fontSize: "12px", flexShrink: 0 }}>
                  {item.s} × {workLabel} · {restSec}s rest
                </span>
              </li>
            );
          })}
        </ul>

        <div style={{ marginTop: "20px", display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn gh"
            style={{ flex: "1 1 90px", justifyContent: "center" }}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleStart}
            style={{ flex: "2 1 180px", justifyContent: "center" }}
          >
            Start Guided Session
          </button>
        </div>
      </div>
    </div>
  );
}
