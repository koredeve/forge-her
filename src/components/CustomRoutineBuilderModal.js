"use client";
import React, { useState, useEffect, useMemo } from "react";
import { EXDB, CATS } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { filterExercises, parseHoldSeconds } from "@/lib/fitnessLogic";
import { haptics } from "@/lib/haptics";

const HOLD_EXERCISE_IDS = new Set([
  "vacuum",
  "plank",
  "sidep",
  "cobra",
  "superman",
  "chestprayer",
  "flutter",
  "dog"
]);

const DEFAULT_EXERCISES = [
  { x: "vacuum", s: 3, sec: 20, rest: 30 },
  { x: "glutebridge", s: 3, r: "15", rest: 45 }
];

export default function CustomRoutineBuilderModal({ isOpen, onClose, initialRoutine = null }) {
  if (!isOpen) return null;
  return (
    <CustomRoutineBuilderInner
      key={initialRoutine?.id || "new"}
      onClose={onClose}
      initialRoutine={initialRoutine}
    />
  );
}

function CustomRoutineBuilderInner({ onClose, initialRoutine }) {
  const { saveCustomRoutine, startWorkout, showToast } = useFitness();

  const [routineName, setRoutineName] = useState(() => initialRoutine?.n || "");
  const [category, setCategory] = useState(() => initialRoutine?.cat || "tummy");
  const [level, setLevel] = useState(() => initialRoutine?.lv || 2);
  const [exercises, setExercises] = useState(() =>
    Array.isArray(initialRoutine?.ex) && initialRoutine.ex.length > 0
      ? initialRoutine.ex.map((item) => ({ ...item }))
      : DEFAULT_EXERCISES
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const filteredExercises = useMemo(
    () => filterExercises(EXDB, { query: searchQuery }),
    [searchQuery]
  );

  const handleAddExercise = (exId) => {
    const exObj = EXDB.find((e) => e.id === exId);
    if (!exObj) return;

    const isHold = HOLD_EXERCISE_IDS.has(exObj.id);
    const newEx = isHold
      ? { x: exObj.id, s: 3, sec: 30, rest: 30 }
      : { x: exObj.id, s: 3, r: "12", rest: 45 };

    setExercises((prev) => [...prev, newEx]);
    setSearchQuery("");
    haptics.light();
    showToast(`Added ${exObj.n}.`);
  };

  const handleRemoveExercise = (idx) => {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
    haptics.light();
  };

  const handleMoveExercise = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= exercises.length) return;
    setExercises((prev) => {
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
    haptics.light();
  };

  const handleUpdateExercise = (idx, field, value) => {
    setExercises((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleToggleMode = (idx) => {
    setExercises((prev) => {
      const copy = [...prev];
      const item = { ...copy[idx] };
      if (item.sec != null) {
        delete item.sec;
        item.r = "12";
      } else {
        delete item.r;
        item.sec = 30;
      }
      copy[idx] = item;
      return copy;
    });
    haptics.light();
  };

  const totalSeconds = exercises.reduce((acc, e) => {
    const sets = Math.max(1, Number(e.s) || 3);
    const parsedSec = e.sec != null ? parseHoldSeconds(e.sec) : null;
    const workTime = parsedSec ?? 35;
    const restTime = Number(e.rest) || 45;
    return acc + sets * (workTime + restTime);
  }, 0);
  const estimatedMins = Math.max(5, Math.round(totalSeconds / 60));

  const handleSave = async (andStart = false) => {
    if (!routineName.trim()) {
      showToast("Give your custom routine a name.");
      return;
    }
    if (exercises.length === 0) {
      showToast("Add at least 1 exercise to save.");
      return;
    }

    const routineData = {
      id: initialRoutine?.id || `custom_${Date.now()}`,
      n: routineName.trim(),
      cat: category,
      lv: level,
      mins: estimatedMins,
      tag: `Custom · ${exercises.length} Exercises`,
      ex: exercises
    };

    const saved = await saveCustomRoutine(routineData);
    haptics.success();

    if (andStart) {
      startWorkout(saved);
    }
    onClose();
  };

  return (
    <div
      className="ov show"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ zIndex: 1250 }}
      role="dialog"
      aria-modal="true"
      aria-label={initialRoutine ? "Edit Custom Routine" : "Build Custom Routine"}
    >
      <div
        className="sheet"
        style={{
          maxWidth: "580px",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          padding: "20px"
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px", gap: "10px" }}>
          <div>
            <span className="kicker-text" style={{ fontSize: "10.5px" }}>
              CUSTOM ROUTINE BUILDER
            </span>
            <h3 style={{ fontSize: "21px", margin: "2px 0 0" }}>
              {initialRoutine ? "Edit Custom Routine" : "Build Custom Routine"}
            </h3>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close routine builder">
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "14px", paddingRight: "2px" }}>
          <div>
            <label htmlFor="routine-name-inp" style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "var(--mut)", marginBottom: "5px" }}>
              ROUTINE NAME
            </label>
            <input
              id="routine-name-inp"
              type="text"
              className="inp"
              placeholder="e.g. Morning Waist & Glute Sculpt"
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label htmlFor="routine-cat-sel" style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "var(--mut)", marginBottom: "5px" }}>
                CATEGORY
              </label>
              <select
                id="routine-cat-sel"
                className="inp"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.entries(CATS).map(([catKey, catObj]) => (
                  <option key={catKey} value={catKey}>
                    {catObj.n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="routine-lv-sel" style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "var(--mut)", marginBottom: "5px" }}>
                TARGET LEVEL
              </label>
              <select
                id="routine-lv-sel"
                className="inp"
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
              >
                <option value={1}>Level 1 (Foundation)</option>
                <option value={2}>Level 2 (Intermediate)</option>
                <option value={3}>Level 3 (Advanced)</option>
              </select>
            </div>
          </div>

          {/* Selected Sequence */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--mut)" }}>
                MOVEMENTS ({exercises.length}) · ~{estimatedMins} MINS
              </span>
            </div>

            {exercises.length === 0 ? (
              <div
                style={{
                  padding: "20px",
                  textAlign: "center",
                  border: "1.5px dashed var(--ln)",
                  borderRadius: "12px",
                  color: "var(--mut)",
                  fontSize: "13px"
                }}
              >
                No movements added yet. Pick from the {EXDB.length}-movement library below.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {exercises.map((item, idx) => {
                  const exObj = EXDB.find((e) => e.id === item.x) || { n: item.x };
                  const isSec = item.sec != null;

                  return (
                    <div
                      key={`${item.x}_${idx}`}
                      style={{
                        background: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid var(--ln)",
                        borderRadius: "10px",
                        padding: "10px 12px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                          <span
                            className="mono-num"
                            style={{
                              width: "22px",
                              height: "22px",
                              borderRadius: "50%",
                              background: "rgba(244, 108, 162, 0.16)",
                              color: "var(--acc)",
                              fontSize: "11px",
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0
                            }}
                          >
                            {idx + 1}
                          </span>
                          <b style={{ fontSize: "13.5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {exObj.n}
                          </b>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ padding: "3px 7px", fontSize: "11px" }}
                            disabled={idx === 0}
                            onClick={() => handleMoveExercise(idx, -1)}
                            aria-label="Move up"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ padding: "3px 7px", fontSize: "11px" }}
                            disabled={idx === exercises.length - 1}
                            onClick={() => handleMoveExercise(idx, 1)}
                            aria-label="Move down"
                          >
                            ▼
                          </button>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ padding: "3px 7px", fontSize: "11px", color: "var(--danger)" }}
                            onClick={() => handleRemoveExercise(idx)}
                            aria-label="Remove movement"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr", gap: "8px", alignItems: "center" }}>
                        <div>
                          <span className="mut" style={{ fontSize: "10px", display: "block", marginBottom: "2px" }}>SETS</span>
                          <select
                            className="inp"
                            value={item.s}
                            onChange={(e) => handleUpdateExercise(idx, "s", Number(e.target.value))}
                            style={{ padding: "6px 8px", fontSize: "12px" }}
                          >
                            {[1, 2, 3, 4, 5, 6, 8].map((s) => (
                              <option key={s} value={s}>{s} sets</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" }}>
                            <span className="mut" style={{ fontSize: "10px" }}>{isSec ? "HOLD (S)" : "REPS"}</span>
                            <button
                              type="button"
                              onClick={() => handleToggleMode(idx)}
                              style={{ color: "var(--acc)", fontSize: "10px", fontWeight: 700 }}
                            >
                              {isSec ? "To Reps" : "To Sec"}
                            </button>
                          </div>
                          {isSec ? (
                            <input
                              type="number"
                              className="inp mono-num"
                              min={5}
                              max={300}
                              step={5}
                              value={item.sec}
                              onChange={(e) => handleUpdateExercise(idx, "sec", Number(e.target.value))}
                              style={{ padding: "6px 8px", fontSize: "12px" }}
                            />
                          ) : (
                            <input
                              type="text"
                              className="inp"
                              value={item.r ?? ""}
                              onChange={(e) => handleUpdateExercise(idx, "r", e.target.value)}
                              style={{ padding: "6px 8px", fontSize: "12px" }}
                              placeholder="12"
                            />
                          )}
                        </div>

                        <div>
                          <span className="mut" style={{ fontSize: "10px", display: "block", marginBottom: "2px" }}>REST</span>
                          <select
                            className="inp"
                            value={item.rest}
                            onChange={(e) => handleUpdateExercise(idx, "rest", Number(e.target.value))}
                            style={{ padding: "6px 8px", fontSize: "12px" }}
                          >
                            <option value={15}>15s</option>
                            <option value={30}>30s</option>
                            <option value={45}>45s</option>
                            <option value={60}>60s</option>
                            <option value={90}>90s</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add Movement Library Picker */}
          <div
            style={{
              border: "1px solid var(--ln)",
              borderRadius: "12px",
              padding: "12px",
              background: "rgba(0, 0, 0, 0.22)"
            }}
          >
            <label htmlFor="routine-search-inp" style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "var(--tx)", marginBottom: "8px" }}>
              + ADD FROM MOVEMENT LIBRARY ({EXDB.length} TOTAL)
            </label>

            <input
              id="routine-search-inp"
              type="text"
              className="inp"
              placeholder="Search movement or muscle (e.g. gluteus medius, vacuum, pushup)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ marginBottom: "10px", padding: "8px 12px", fontSize: "12.5px" }}
            />

            <div
              style={{
                maxHeight: "150px",
                overflowY: "auto",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                gap: "6px"
              }}
            >
              {filteredExercises.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className="btn gh sm"
                  style={{
                    padding: "6px 9px",
                    textAlign: "left",
                    justifyContent: "flex-start",
                    fontSize: "11.5px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}
                  onClick={() => handleAddExercise(e.id)}
                >
                  <span style={{ color: "var(--acc)", fontWeight: 800 }}>+</span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{e.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "14px",
            paddingTop: "12px",
            borderTop: "1px solid var(--ln)",
            flexWrap: "wrap",
            gap: "8px"
          }}
        >
          <button type="button" className="btn gh sm" onClick={onClose}>
            Cancel
          </button>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn gh sm"
              style={{ borderColor: "var(--acc)", color: "var(--acc)" }}
              onClick={() => handleSave(false)}
            >
              Save Routine
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() => handleSave(true)}
            >
              Save & Start
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
