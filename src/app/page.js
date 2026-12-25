"use client";
import React, { useState } from "react";
import Link from "next/link";
import { CATS, EXDB, WORKOUTS, SKILLS, PROGRAMS } from "@/data/db";
import { buildWeeklyActivity } from "@/lib/fitnessLogic";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import WorkoutModal from "@/components/WorkoutModal";
import WelcomeModal from "@/components/WelcomeModal";

const FAQS = [
  {
    q: "Will bodyweight training make my waist or thighs bulky?",
    a: "No. FORGE HER is programmed to avoid heavy weighted side-bends and quad-dominant loading. We prioritize Transverse Abdominis (TVA) draw-ins to tighten the waistline, gluteus medius activation for hip curvature, and thoracic posture work."
  },
  {
    q: "How does the Stomach Vacuum (TVA) flatten the lower stomach?",
    a: "Standard sit-ups only train the superficial rectus abdominis. The Transverse Abdominis acts as an internal muscular belt; controlled exhales and draw-ins strengthen this deep layer so the abdominal wall rests flatter and tighter."
  },
  {
    q: "Can posture exercises naturally elevate the décolletage?",
    a: "Yes. Forward-rounded shoulders collapse the ribcage and chest line. Strengthening the rhomboids, lower traps, and upper clavicular pectorals opens the shoulders and creates an upright, lifted silhouette."
  },
  {
    q: "How does the 7-Day Free Trial work?",
    a: `Create a free account to unlock all ${SKILLS.length} sculpt ladders through Level 6, all ${PROGRAMS.length} multi-week programs, and cross-device cloud sync for 7 full days with no card required.`
  },
  {
    q: "Do I need equipment or a gym membership?",
    a: `Almost all ${EXDB.length} movements require only a mat and bodyweight, with optional everyday items like a chair, wall, or towel for incline pushes, tricep dips, and rows.`
  }
];

const WORKOUT_PICTURES = {
  w1: "/reference/vacuum.jpg",
  w2: "/reference/glutebridge.jpg",
  w3: "/reference/cobra.jpg",
  w4: "/reference/chestprayer.jpg",
  w5: "/reference/donkey.jpg",
  w6: "/banners/hero.jpg",
  w7: "/reference/pushup.jpg",
  w8: "/reference/tricepdip.jpg"
};

export default function Home() {
  const { logs, getStreak, getSkillsPct, showToast } = useFitness();
  const { user, isPro, trialClaimed, claimFreeTrial, openAuthModal } = useAuth();
  const [previewWorkout, setPreviewWorkout] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [isClaimingTrial, setIsClaimingTrial] = useState(false);
  const [trialError, setTrialError] = useState("");
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const streak = getStreak();
  const mastery = getSkillsPct();
  const total = logs.length;
  const wk = buildWeeklyActivity(logs).reduce((acc, d) => acc + d.sessions, 0);

  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  const ignitionWorkout = WORKOUTS.find((w) => w.id === "w1") || WORKOUTS[0];

  const handleStartWorkout = () => {
    setPreviewWorkout(ignitionWorkout);
  };

  const handleClaimTrial = async () => {
    setTrialError("");
    if (!user) {
      openAuthModal("Create a free account to activate your 7-day trial pass.", "signup");
      return;
    }
    setIsClaimingTrial(true);
    try {
      await claimFreeTrial();
      showToast("7-Day Free Trial activated.");
    } catch (e) {
      setTrialError(e.message || "Could not activate the 7-day free trial.");
    } finally {
      setIsClaimingTrial(false);
    }
  };

  return (
    <div className="vw active" id="v-home">
      {/* Editorial Hero */}
      <section
        style={{
          position: "relative",
          borderRadius: "24px",
          overflow: "hidden",
          border: "1px solid var(--ln)",
          marginBottom: "20px",
          background: "var(--p)"
        }}
      >
        <img
          src="/banners/hero.jpg"
          alt="FORGE HER movement studio"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.34,
            display: "block"
          }}
        />
        <div
          style={{
            position: "relative",
            minHeight: "clamp(300px, 46vh, 410px)",
            background: "linear-gradient(180deg, rgba(12, 10, 15, 0.25) 0%, rgba(12, 10, 15, 0.94) 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "clamp(18px, 4vw, 34px)"
          }}
        >
          <div className="meta-inline" style={{ marginBottom: "10px", color: "var(--tx-dim)" }}>
            <span style={{ color: "var(--acc)", fontWeight: 600 }}>{dateStr}</span>
            <span aria-hidden="true">·</span>
            <span>{user ? (user.displayName || user.email?.split("@")[0]) : "Guest Mode (Saved Locally)"}</span>
            <span aria-hidden="true">·</span>
            <span>{EXDB.length} Movements</span>
          </div>

          <h1 className="pg" style={{ margin: "0 0 10px", maxWidth: "16ch" }}>
            Sculpt your <em>silhouette</em> from within.
          </h1>

          <p className="sub" style={{ margin: "0 0 20px", maxWidth: "56ch" }}>
            Feminine calisthenics & biomechanics: strict push-up progressions, deep TVA waistline vacuums, hourglass glute medius work, and poised anti-hunch posture.
          </p>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="btn btn-primary" onClick={handleStartWorkout}>
              Start {ignitionWorkout.n}
            </button>
            <Link href="/sculpt" className="btn gh">
              Explore {SKILLS.length} Sculpt Ladders
            </Link>
            <button
              type="button"
              className="btn gh sm"
              onClick={() => setWelcomeOpen(true)}
            >
              60s Blueprint & Tour
            </button>
          </div>
        </div>
      </section>

      {/* 7-Day Free Trial Banner */}
      {!isPro && !trialClaimed && (
        <section
          className="trial-box"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "14px",
            marginBottom: "22px"
          }}
        >
          <div style={{ minWidth: 0, flex: "1 1 260px" }}>
            <div className="meta-inline" style={{ marginBottom: "4px" }}>
              <span style={{ color: "var(--acc)", fontWeight: 700 }}>7-Day Free Trial</span>
              <span aria-hidden="true">·</span>
              <span>No card required</span>
            </div>
            <p className="sm" style={{ color: "var(--tx-dim)", margin: 0 }}>
              Unlock all {SKILLS.length} sculpt ladders through Level 6, all {PROGRAMS.length} multi-week programs, and cross-device cloud sync.
            </p>
            {trialError && (
              <p role="alert" className="sm" style={{ color: "#fca5a5", marginTop: "6px" }}>
                {trialError}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary sm"
            disabled={isClaimingTrial}
            onClick={handleClaimTrial}
          >
            {isClaimingTrial ? "Activating..." : "Activate 7-Day Trial"}
          </button>
        </section>
      )}

      {/* 4-Column KPI Strip */}
      <section aria-label="Training Summary" className="g4" style={{ marginBottom: "30px" }}>
        <div className="stat">
          <div className="v" style={{ color: "var(--acc)" }}>{streak}</div>
          <div className="l">Daily Streak</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: "var(--acc-warm)" }}>{mastery}%</div>
          <div className="l">Sculpt Mastery</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: "var(--acc-gold)" }}>{total}</div>
          <div className="l">Sessions Logged</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: "var(--ok)" }}>{wk}</div>
          <div className="l">Last 7 Days</div>
        </div>
      </section>

      {/* Signature Workouts Section */}
      <div className="sect">
        <div>
          <span className="kicker-text">GUIDED MAT SESSIONS</span>
          <h2 style={{ marginTop: "2px" }}>All {WORKOUTS.length} Signature Workouts</h2>
        </div>
        <Link href="/programs" className="sm" style={{ color: "var(--acc)", fontWeight: 600, textDecoration: "none" }}>
          View {PROGRAMS.length} Programs →
        </Link>
      </div>

      <div className="g3" style={{ marginBottom: "36px" }}>
        {WORKOUTS.map((w) => (
          <article
            key={w.id}
            className="card"
            style={{
              padding: 0,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column"
            }}
          >
            <div style={{ position: "relative", width: "100%", height: "152px", background: "#110e15", overflow: "hidden" }}>
              <img
                src={WORKOUT_PICTURES[w.id] || "/banners/hero.jpg"}
                alt={w.n}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(12,10,15,0.08) 0%, rgba(12,10,15,0.82) 100%)"
                }}
              />
            </div>

            <div style={{ padding: "16px 18px 18px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
              <div>
                <div className="meta-inline" style={{ marginBottom: "6px" }}>
                  <span style={{ color: CATS[w.cat]?.c || "var(--acc)", fontWeight: 600 }}>
                    {CATS[w.cat]?.n || w.cat}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="mono-num">{w.mins} min</span>
                  <span aria-hidden="true">·</span>
                  <span>Level {w.lv}</span>
                </div>
                <h3 style={{ fontSize: "17px", fontWeight: 700, margin: "0 0 6px", color: "var(--tx)" }}>
                  {w.n}
                </h3>
                <p className="mut sm" style={{ margin: 0, lineHeight: 1.45 }}>
                  {w.tag}
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: "1px solid var(--ln)" }}>
                <span className="mut sm mono-num">{w.ex.length} exercises</span>
                <button
                  type="button"
                  className="btn gh sm"
                  style={{ borderColor: "rgba(244, 108, 162, 0.35)", color: "var(--acc)" }}
                  onClick={() => setPreviewWorkout(w)}
                >
                  Preview & Start
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Progressive Sculpt Ladders Overview */}
      <div className="sect">
        <div>
          <span className="kicker-text">PROGRESSIVE MASTERY</span>
          <h2 style={{ marginTop: "2px" }}>The {SKILLS.length} Sculpt Ladders</h2>
        </div>
        <Link href="/sculpt" className="sm" style={{ color: "var(--acc)", fontWeight: 600, textDecoration: "none" }}>
          Open All Ladders →
        </Link>
      </div>

      <div className="g2" style={{ marginBottom: "36px" }}>
        {SKILLS.map((sk, idx) => (
          <Link
            key={sk.id}
            href={`/sculpt#${sk.id}`}
            className="card cl"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "14px",
              padding: "16px 18px"
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="meta-inline" style={{ marginBottom: "4px" }}>
                <span className="mono-num" style={{ color: "var(--acc)" }}>0{idx + 1}</span>
                <span aria-hidden="true">·</span>
                <span>{sk.lv.length} milestones</span>
              </div>
              <b style={{ display: "block", fontSize: "16px", color: "var(--tx)", marginBottom: "2px" }}>
                {sk.n}
              </b>
              <span className="mut sm">Starts with {sk.lv[0][0]}</span>
            </div>
            <span style={{ color: "var(--acc)", fontSize: "16px", flexShrink: 0 }} aria-hidden="true">→</span>
          </Link>
        ))}
      </div>

      {/* Biomechanics Overview */}
      <section className="card" style={{ padding: "24px", marginBottom: "36px" }}>
        <span className="kicker-text">BIOMECHANICS PRINCIPLES</span>
        <h2 style={{ fontSize: "22px", margin: "4px 0 18px" }}>
          How FORGE HER Sculpts Lean Definition
        </h2>

        <div className="g3">
          <div style={{ paddingTop: "12px", borderTop: "1px solid var(--ln)" }}>
            <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", marginBottom: "6px" }}>
              01. TVA Internal Corset
            </b>
            <p className="mut sm" style={{ lineHeight: 1.55 }}>
              Transverse Abdominis draw-ins train deep abdominal stabilization inward rather than building outward pressure from high-momentum crunches.
            </p>
          </div>
          <div style={{ paddingTop: "12px", borderTop: "1px solid var(--ln)" }}>
            <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", marginBottom: "6px" }}>
              02. Glute Medius Shape
            </b>
            <p className="mut sm" style={{ lineHeight: 1.55 }}>
              Targeted fire hydrants, clamshells, curtsy lunges, and frog pumps isolate the upper and outer glute shelf without excessive quad loading.
            </p>
          </div>
          <div style={{ paddingTop: "12px", borderTop: "1px solid var(--ln)" }}>
            <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", marginBottom: "6px" }}>
              03. Anti-Hunch Posture & Lift
            </b>
            <p className="mut sm" style={{ lineHeight: 1.55 }}>
              Strengthening the rhomboids, lower traps, and clavicular pectorals pulls forward shoulders back and elevates the décolletage naturally.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section style={{ marginBottom: "24px" }}>
        <div className="sect" style={{ marginTop: 0 }}>
          <div>
            <span className="kicker-text">COMMON QUESTIONS</span>
            <h2 style={{ marginTop: "2px" }}>Frequently Asked Questions</h2>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {FAQS.map((f, i) => {
            const expanded = openFaq === i;
            return (
              <div key={i} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : i)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    padding: "16px 20px",
                    textAlign: "left"
                  }}
                >
                  <b style={{ fontSize: "15px", color: "var(--tx)" }}>{f.q}</b>
                  <span style={{ color: "var(--acc)", fontSize: "18px", flexShrink: 0 }} aria-hidden="true">
                    {expanded ? "−" : "+"}
                  </span>
                </button>
                {expanded && (
                  <p className="mut sm" style={{ padding: "0 20px 18px", lineHeight: 1.6, color: "var(--tx-dim)" }}>
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Modals */}
      {previewWorkout && (
        <WorkoutModal workout={previewWorkout} onClose={() => setPreviewWorkout(null)} />
      )}

      <WelcomeModal
        isOpen={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        onStartWorkout={handleStartWorkout}
      />
    </div>
  );
}
