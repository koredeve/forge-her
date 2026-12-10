"use client";
import React, { useState } from "react";
import { PROGRAMS, WORKOUTS, CATS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import WorkoutModal from "@/components/WorkoutModal";
import CustomRoutineBuilderModal from "@/components/CustomRoutineBuilderModal";

const FREE_PROGRAMS = ["p1"];

export default function Programs() {
  const { startWorkout, customRoutines = [], deleteCustomRoutine } = useFitness();
  const { isPro, openProModal } = useAuth();
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleProgramAction = (pId, pName, wId) => {
    const isLocked = !isPro && !FREE_PROGRAMS.includes(pId);
    if (isLocked) {
      openProModal(pName);
      return;
    }
    const w = WORKOUTS.find((item) => item.id === wId);
    setSelectedWorkout(w);
  };

  const handleDirectStart = (pId, pName, wId) => {
    const isLocked = !isPro && !FREE_PROGRAMS.includes(pId);
    if (isLocked) {
      openProModal(pName);
      return;
    }
    startWorkout(wId);
  };

  return (
    <div className="vw active" id="v-programs">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "22px" }}>
        <div>
          <span className="kicker-text">STRUCTURED PERIODIZATION</span>
          <h1 className="pg" style={{ margin: "4px 0 8px" }}>
            Sculpt <em>Programs</em>
          </h1>
          <p className="sub" style={{ margin: 0 }}>
            {PROGRAMS.length} multi-week progressive roadmaps and {WORKOUTS.length} standalone mat workouts, plus a custom routine builder using all {EXDB.length} movements.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn gh sm"
            style={{ borderColor: "rgba(244, 108, 162, 0.4)", color: "var(--acc)" }}
            onClick={() => {
              setEditingRoutine(null);
              setBuilderOpen(true);
            }}
          >
            + Build Custom Routine
          </button>

          {!isPro && (
            <button
              type="button"
              className="btn btn-primary sm"
              onClick={() => openProModal(`All ${PROGRAMS.length} Sculpt Programs`)}
            >
              Unlock All {PROGRAMS.length} Programs
            </button>
          )}
        </div>
      </div>

      {/* Multi-Week Programs Grid */}
      <div className="g2" style={{ marginBottom: "36px" }}>
        {PROGRAMS.map((p) => {
          const isLocked = !isPro && !FREE_PROGRAMS.includes(p.id);

          return (
            <article key={p.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ position: "relative", height: "144px", width: "100%", overflow: "hidden", background: "#140e17" }}>
                <img
                  src="/banners/hero.jpg"
                  alt={p.n}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: isLocked ? 0.18 : 0.34,
                    display: "block"
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(12,10,15,0.18) 0%, rgba(12,10,15,0.95) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    padding: "16px 18px"
                  }}
                >
                  <div className="meta-inline" style={{ marginBottom: "4px" }}>
                    <span style={{ color: CATS[p.cat]?.c || "var(--acc)", fontWeight: 600 }}>
                      {CATS[p.cat]?.n}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{p.wks}</span>
                    <span aria-hidden="true">·</span>
                    <span>Level {p.lv}</span>
                    {isLocked && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: "var(--acc)" }}>PRO</span>
                      </>
                    )}
                  </div>
                  <h2 style={{ fontSize: "20px", margin: 0, color: "var(--tx)" }}>{p.n}</h2>
                </div>
              </div>

              <div style={{ padding: "18px" }}>
                <p className="mut sm" style={{ color: "var(--tx-dim)", margin: "0 0 14px", lineHeight: 1.5 }}>
                  {p.focus}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(126px, 1fr))",
                    gap: "8px"
                  }}
                >
                  {p.days.map(([d, wId], idx) => {
                    const w = WORKOUTS.find((item) => item.id === wId);
                    if (wId === "rest") {
                      return (
                        <div
                          key={idx}
                          style={{
                            padding: "10px",
                            borderRadius: "12px",
                            border: "1px dashed var(--ln)",
                            background: "rgba(255,255,255,0.015)"
                          }}
                        >
                          <b className="sm" style={{ color: "var(--mut)", display: "block" }}>{d}</b>
                          <span className="mut" style={{ fontSize: "11.5px" }}>Rest & Recover</span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        style={{
                          padding: "10px",
                          borderRadius: "12px",
                          border: "1px solid var(--ln)",
                          background: "var(--bg)",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: "8px"
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleProgramAction(p.id, p.n, wId)}
                          style={{ textAlign: "left", width: "100%" }}
                        >
                          <b className="sm" style={{ color: "var(--acc)", display: "block" }}>{d}</b>
                          <span
                            style={{
                              display: "block",
                              fontWeight: 600,
                              fontSize: "12px",
                              color: "var(--tx)",
                              marginTop: "2px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {w?.n}
                          </span>
                        </button>

                        <button
                          type="button"
                          className={isLocked ? "btn gh sm" : "btn btn-primary sm"}
                          style={{ width: "100%", padding: "5px 8px", minHeight: "32px", fontSize: "11.5px" }}
                          onClick={() => handleDirectStart(p.id, p.n, wId)}
                        >
                          {isLocked ? "Unlock PRO" : "Start"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="mut sm" style={{ marginTop: "14px", fontSize: "12.5px", color: "var(--acc-warm)" }}>
                  Coach tip: {p.tip}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Custom Routines Section */}
      <section style={{ marginBottom: "36px" }}>
        <div className="sect" style={{ marginTop: 0 }}>
          <div>
            <span className="kicker-text">CUSTOM BUILDER</span>
            <h2 style={{ marginTop: "2px" }}>Your Custom Routines</h2>
          </div>
          <button
            type="button"
            className="btn btn-primary sm"
            onClick={() => {
              setEditingRoutine(null);
              setBuilderOpen(true);
            }}
          >
            + Create Routine
          </button>
        </div>

        {customRoutines.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "34px 20px", borderStyle: "dashed" }}>
            <h3 style={{ fontSize: "18px", marginBottom: "8px" }}>Build Your Own Sculpt Routine</h3>
            <p className="mut sm" style={{ maxWidth: "460px", margin: "0 auto 18px" }}>
              Combine any of the {EXDB.length} movements in the catalog, choose sets, reps, or timed holds, and launch directly in the guided player. Saved locally for guests and synced when signed in.
            </p>
            <button
              type="button"
              className="btn btn-primary sm"
              onClick={() => {
                setEditingRoutine(null);
                setBuilderOpen(true);
              }}
            >
              Open Routine Builder
            </button>
          </div>
        ) : (
          <div className="g3">
            {customRoutines.map((cr) => {
              const isConfirming = confirmDeleteId === cr.id;
              return (
                <article key={cr.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
                  <div>
                    <div className="meta-inline" style={{ marginBottom: "6px" }}>
                      <span style={{ color: "var(--acc)" }}>Custom</span>
                      <span aria-hidden="true">·</span>
                      <span className="mono-num">~{cr.mins || 15} min</span>
                      <span aria-hidden="true">·</span>
                      <span className="mono-num">{cr.ex?.length || 0} exercises</span>
                    </div>
                    <h3 style={{ fontSize: "17px", margin: 0 }}>{cr.n}</h3>
                  </div>

                  {isConfirming ? (
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button
                        type="button"
                        className="btn danger sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          deleteCustomRoutine(cr.id);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        className="btn gh sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="btn btn-primary sm"
                        style={{ flex: 1 }}
                        onClick={() => startWorkout(cr.id)}
                      >
                        Start
                      </button>
                      <button
                        type="button"
                        className="btn gh sm"
                        onClick={() => {
                          setEditingRoutine(cr);
                          setBuilderOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn gh sm"
                        style={{ color: "#fca5a5" }}
                        onClick={() => setConfirmDeleteId(cr.id)}
                        aria-label={`Delete ${cr.n}`}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Standalone Sessions Catalog */}
      <section>
        <div className="sect" style={{ marginTop: 0 }}>
          <div>
            <span className="kicker-text">STANDALONE SESSIONS</span>
            <h2 style={{ marginTop: "2px" }}>All {WORKOUTS.length} Guided Workouts</h2>
          </div>
        </div>

        <div className="g3">
          {WORKOUTS.map((w) => (
            <article key={w.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
              <div>
                <div className="meta-inline" style={{ marginBottom: "6px" }}>
                  <span style={{ color: CATS[w.cat]?.c || "var(--acc)", fontWeight: 600 }}>
                    {CATS[w.cat]?.n}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="mono-num">{w.mins} min</span>
                  <span aria-hidden="true">·</span>
                  <span>Level {w.lv}</span>
                </div>
                <h3 style={{ fontSize: "17px", margin: "0 0 6px" }}>{w.n}</h3>
                <p className="mut sm" style={{ margin: 0 }}>{w.tag}</p>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="btn gh sm"
                  style={{ flex: 1 }}
                  onClick={() => setSelectedWorkout(w)}
                >
                  Preview
                </button>
                <button
                  type="button"
                  className="btn btn-primary sm"
                  style={{ flex: 1 }}
                  onClick={() => startWorkout(w.id)}
                >
                  Start
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <WorkoutModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />
      <CustomRoutineBuilderModal
        isOpen={builderOpen}
        onClose={() => {
          setBuilderOpen(false);
          setEditingRoutine(null);
        }}
        initialRoutine={editingRoutine}
      />
    </div>
  );
}
