"use client";
import React, { useState } from "react";
import { SKILLS, WORKOUTS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import WorkoutModal from "@/components/WorkoutModal";
import ExerciseModal from "@/components/ExerciseModal";
import { haptics } from "@/lib/haptics";

const FREE_SKILLS = ["pushup", "vacuum", "glutebridge"];

export default function Sculpt() {
  const { skills, toggleSkill, getSkillsPct, startWorkout } = useFitness();
  const { user, isPro, openProModal } = useAuth();

  const [openSkills, setOpenSkills] = useState({
    pushup: true,
    vacuum: true,
    glutebridge: true,
    hydrant: false,
    posture: false
  });
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [selectedEx, setSelectedEx] = useState(null);

  const toggleOpen = (id) => {
    setOpenSkills((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const masteryPct = getSkillsPct();
  const totalMilestones = SKILLS.reduce((sum, s) => sum + s.lv.length, 0);
  const masteredMilestones = SKILLS.reduce(
    (sum, s) => sum + (skills[s.id] || []).filter(Boolean).length,
    0
  );

  const openFormPreview = (levelTitle, skillId) => {
    const cleanLead = levelTitle.split("·")[0].trim().toLowerCase();
    const match =
      EXDB.find(
        (e) =>
          e.n.toLowerCase().includes(cleanLead) ||
          cleanLead.includes(e.n.toLowerCase())
      ) ||
      EXDB.find((e) => e.id === skillId) ||
      (skillId === "posture" ? EXDB.find((e) => e.id === "cobra") : EXDB[0]);
    setSelectedEx(match);
  };

  const handleLevelClick = (skillId, levelIdx, skillName) => {
    const isLevelLocked = !isPro && (!FREE_SKILLS.includes(skillId) || levelIdx >= 2);
    if (isLevelLocked) {
      haptics.countdown();
      openProModal(`${skillName} (Level ${levelIdx + 1})`);
      return;
    }
    haptics.medium();
    toggleSkill(skillId, levelIdx);
  };

  return (
    <div className="vw active" id="v-sculpt">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "20px" }}>
        <div>
          <span className="kicker-text">PROGRESSIVE BODYWEIGHT MASTERY</span>
          <h1 className="pg" style={{ margin: "4px 0 8px" }}>
            Sculpt <em>Ladders</em>
          </h1>
          <p className="sub" style={{ margin: 0 }}>
            {SKILLS.length} structured skill trees spanning {totalMilestones} milestones. Track free foundational levels immediately{!user ? " (saved locally on this device)" : ""}.
          </p>
        </div>

        {!isPro && (
          <button
            type="button"
            className="btn btn-primary sm"
            onClick={() => openProModal(`All ${SKILLS.length} Sculpt Ladders`)}
          >
            Unlock All {SKILLS.length} Ladders
          </button>
        )}
      </div>

      {/* Mastery Summary Strip */}
      <div className="g3" style={{ marginBottom: "24px" }}>
        <div className="stat">
          <div className="v" style={{ color: "var(--acc)" }}>{masteryPct}%</div>
          <div className="l">Overall Mastery</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: "var(--tx)" }}>
            {masteredMilestones}/{totalMilestones}
          </div>
          <div className="l">Milestones Completed</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: "var(--ok)" }}>{FREE_SKILLS.length}</div>
          <div className="l">Free Starter Trees (Lv1–2)</div>
        </div>
      </div>

      {/* Sculpt Ladders Grid */}
      <div className="g2" id="skGrid" style={{ marginBottom: "36px" }}>
        {SKILLS.map((s) => {
          const userLevels = skills[s.id] || [];
          const doneCount = s.lv.filter((_, i) => userLevels[i]).length;
          const pct = Math.round((doneCount / s.lv.length) * 100);
          const isOpen = !!openSkills[s.id];
          const isSkillLocked = !isPro && !FREE_SKILLS.includes(s.id);

          return (
            <section
              key={s.id}
              className="card"
              id={s.id}
              style={{
                borderColor: isSkillLocked ? "var(--ln)" : "rgba(244, 108, 162, 0.28)"
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleOpen(s.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  textAlign: "left"
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="meta-inline" style={{ marginBottom: "3px" }}>
                    <span className="mono-num">
                      {doneCount} of {s.lv.length} unlocked
                    </span>
                    {isSkillLocked && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: "var(--acc)" }}>PRO Ladder</span>
                      </>
                    )}
                  </div>
                  <h2 style={{ fontSize: "17px", fontWeight: 700, margin: 0, color: "var(--tx)" }}>
                    {s.n}
                  </h2>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                  <span className="mono-num" style={{ fontSize: "17px", fontWeight: 700, color: "var(--acc)" }}>
                    {pct}%
                  </span>
                  <span style={{ color: "var(--mut)", fontSize: "14px" }} aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </div>
              </button>

              <div className="pb" style={{ marginTop: "12px" }}>
                <i style={{ width: `${pct}%` }} />
              </div>

              {isOpen && (
                <div style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {s.lv.map((l, i) => {
                    const isProLocked = !isPro && (!FREE_SKILLS.includes(s.id) || i >= 2);
                    const isMastered = i < doneCount;
                    const isCurrentTarget = i === doneCount && !isProLocked;

                    return (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          padding: "10px 12px",
                          borderRadius: "12px",
                          border: isCurrentTarget
                            ? "1px solid rgba(244, 108, 162, 0.45)"
                            : "1px solid var(--ln)",
                          background: isCurrentTarget
                            ? "rgba(244, 108, 162, 0.07)"
                            : isMastered
                            ? "rgba(62, 213, 152, 0.06)"
                            : "var(--bg)",
                          opacity: isProLocked ? 0.72 : 1
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleLevelClick(s.id, i, s.n)}
                          style={{
                            display: "flex",
                            gap: "10px",
                            alignItems: "flex-start",
                            textAlign: "left",
                            flex: 1,
                            minWidth: 0
                          }}
                          aria-label={`${isProLocked ? "Unlock PRO level" : isMastered ? "Uncheck" : "Complete"} Level ${i + 1} ${l[0]}`}
                        >
                          <span
                            className="mono-num"
                            style={{
                              width: "22px",
                              height: "22px",
                              borderRadius: "6px",
                              border: `1.5px solid ${
                                isMastered ? "var(--ok)" : isProLocked ? "var(--ln-hi)" : "var(--acc)"
                              }`,
                              background: isMastered ? "var(--ok)" : "transparent",
                              color: isMastered ? "#0c0a0f" : isProLocked ? "var(--mut)" : "var(--acc)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "11px",
                              fontWeight: 700,
                              flexShrink: 0,
                              marginTop: "2px"
                            }}
                          >
                            {isMastered ? "✓" : isProLocked ? "PRO" : i + 1}
                          </span>

                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap" }}>
                              <b
                                style={{
                                  color: isMastered ? "var(--ok)" : isCurrentTarget ? "var(--acc)" : "var(--tx)",
                                  fontSize: "13.5px"
                                }}
                              >
                                Lv{i + 1} · {l[0]}
                              </b>
                              {isProLocked && (
                                <span className="meta-inline" style={{ color: "var(--acc)", fontSize: "11px" }}>
                                  PRO
                                </span>
                              )}
                              {isCurrentTarget && (
                                <span className="meta-inline" style={{ color: "var(--acc)", fontSize: "11px" }}>
                                  Next target
                                </span>
                              )}
                            </div>
                            <span className="mut sm" style={{ display: "block", fontSize: "12px", marginTop: "2px" }}>
                              {l[1]}
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          className="btn gh sm"
                          style={{ padding: "5px 10px", minHeight: "34px", fontSize: "12px" }}
                          onClick={() => openFormPreview(l[0], s.id)}
                        >
                          Guide
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Associated Routines */}
      <div className="sect">
        <h2>Associated Sculpt Routines</h2>
        <span className="mut sm">Preview exercises or launch immediately</span>
      </div>

      <div className="g3">
        {WORKOUTS.slice(0, 3).map((w) => (
          <article key={w.id} className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
            <div>
              <div className="meta-inline" style={{ marginBottom: "6px" }}>
                <span style={{ color: "var(--acc)" }}>Guided Sculpt</span>
                <span aria-hidden="true">·</span>
                <span className="mono-num">~{w.mins} min</span>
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

      <WorkoutModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />
      <ExerciseModal
        exercise={selectedEx}
        onClose={() => setSelectedEx(null)}
        onSelectExercise={(ex) => setSelectedEx(ex)}
      />
    </div>
  );
}
