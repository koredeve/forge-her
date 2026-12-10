"use client";
import React, { useState, useRef, useEffect } from "react";
import { useFitness } from "@/context/FitnessContext";
import { EXDB, SKILLS, PROGRAMS, WORKOUTS } from "@/data/db";
import { haptics } from "@/lib/haptics";

const HER_KNOWLEDGE = {
  waist: `**How to Cinch the Waistline (TVA Internal Corset):**
• **The Mistake:** Heavy weighted side-bends or endless crunches can thicken external obliques rather than tightening the deep abdominal wall.
• **The Secret:** The **Transverse Abdominis (TVA)** acts like a natural internal corset, drawing the abdominal wall inward.
• **Morning Vacuum Protocol:**
  1. Perform first thing on waking with an empty stomach.
  2. Exhale completely until your lungs are empty.
  3. Pull your navel back toward your spine and slightly up under your ribcage.
  4. Hold 15–30 seconds with shallow breaths for 3–4 rounds.
• **Pair with:** Dead Bugs and Plank Hip Dips for controlled anti-extension core strength.`,

  booty: `**Hourglass Gluteus Medius & Maximus Activation:**
• **Side Hip Curve (Glute Medius):** Fire Hydrants, Side-Lying Clamshells, and Curtsy Lunges build the upper-outer hip shelf.
• **Projection & Lift (Glute Maximus):** Glute Bridges, Single-Leg Thrusts, and Glute-Biased Bulgarian Split Squats.
• **Mind-Muscle Cues:**
  1. Drive through your heels on every Glute Bridge, never your toes.
  2. Tuck your pelvis slightly at the top instead of arching your lower back, and pause for a 2-second squeeze.
  3. Keep knees tracking slightly outward to engage the side glutes.`,

  posture: `**Anti-Hunch Posture & Collarbone Alignment:**
• **Desk Posture Fix:** Rounded shoulders collapse the ribcage, flatten the décolletage line, and push the lower belly forward.
• **Key Realignment Drills:**
  1. **Prone Cobra:** Lie face-down, rotate thumbs toward the ceiling, draw shoulder blades down and back, and hold 25–30s.
  2. **Scapular Wall Slides:** Keep lower back, ribs, and forearms flush to the wall as you glide arms upward.
• **Result:** Taller stance, open collarbones, and cleaner overhead shoulder mechanics.`,

  bust: `**Natural Bustline Lift & Décolletage Toning:**
• **The Biomechanics:** Strengthening the **upper pectoralis major** firms the muscular foundation beneath breast tissue.
• **Targeted Movements:**
  1. **Incline Push-Ups & Strict Knee Push-Ups:** Emphasize the upper clavicular chest fibers cleanly.
  2. **Isometric Prayer Press & Floor Slider Flyes:** Continuous inner-chest tension without heavy dumbbells.
• **Posture Bonus:** Pairing chest presses with Wall Slides opens the thoracic spine for natural lift.`,

  pooch: `**Fixing Lower Belly Pooch (Anterior Pelvic Tilt & Deep Core):**
• **Why It Happens:** Often it is **Anterior Pelvic Tilt**—weak glutes and tight hip flexors tilt the pelvis forward, pushing the lower abdomen outward.
• **3-Step Correction:**
  1. **Activate Glutes:** Build posterior pelvic stability with strict Glute Bridges.
  2. **Dead Bug Anti-Extension:** Glue your lower back flat to the mat while extending opposite limbs slowly.
  3. **Down-Dog to Cobra Flow:** Decompress tight hip flexors and lower-back tension.`,

  cycle: `**Cycle-Synced Training & Hormonal Fueling:**
• **Follicular Phase (Days 1–14):** Rising estrogen supports peak strength, recovery, and insulin sensitivity—ideal for push-up progressions and glute ladders.
• **Luteal Phase (Days 15–28):** Progesterone raises resting energy expenditure by ~120 kcal/day. Favor controlled sculpt tempo, TVA vacuums, posture flows, magnesium-rich foods, and +0.25L extra water.
• **Use the Fuel Tab:** Dial in your exact calories, protein, carbs, healthy fats, and hydration with the interactive calculator.`,

  pushup: `**Push-Up Mastery Blueprint for Women:**
• **Why Push-Ups Deliver:**
  1. Tones the triceps (back of the arms) cleanly.
  2. Strengthens the upper chest and shoulder caps.
  3. Builds anti-extension core bracing across the entire torso.
• **5-Stage Progression:**
  1. **Wall Push-Ups (3×15):** Lock elbows at a 45-degree arrow angle, never flared wide.
  2. **Incline Bench Push-Ups (3×12):** Gradually lower surface height.
  3. **Strict Knee Push-Ups (3×10):** Squeeze glutes, keep a straight line from knees to crown.
  4. **5-Second Slow Negatives (3×5):** Lower from toes with strict control.
  5. **Strict Floor Push-Up:** Brace core, press evenly through palms.`
};

/**
 * Safe React inline markdown renderer for **bold** and *italic* segments
 * (zero raw asterisks, zero dangerouslySetInnerHTML).
 */
function renderInlineMarkdown(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`b_${keyIdx++}`} style={{ fontWeight: 700, color: "#ffffff" }}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`i_${keyIdx++}`} style={{ fontStyle: "italic" }}>
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function renderMessageContent(text) {
  const lines = String(text || "").split("\n");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} style={{ height: "4px" }} />;

        if (trimmed.startsWith("• ")) {
          return (
            <div key={i} style={{ display: "flex", gap: "7px", paddingLeft: "2px" }}>
              <span style={{ color: "var(--acc)", fontWeight: 800, flexShrink: 0 }}>•</span>
              <span>{renderInlineMarkdown(trimmed.slice(2))}</span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={i} style={{ display: "flex", gap: "7px", paddingLeft: "10px" }}>
              <span className="mono-num" style={{ color: "var(--acc)", fontWeight: 700, flexShrink: 0 }}>
                {numMatch[1]}
              </span>
              <span>{renderInlineMarkdown(numMatch[2])}</span>
            </div>
          );
        }

        return <div key={i}>{renderInlineMarkdown(trimmed)}</div>;
      })}
    </div>
  );
}

export default function CoachAssistant() {
  const { activeSession } = useFitness();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "coach",
      text: `Hi! I'm **Coach HER**, your feminine biomechanics and training guide. Ask me about **waist cinching**, **glute activation**, **push-up progressions**, **posture**, or **cycle-synced nutrition**.`
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesContainerRef = useRef(null);

  // Scroll only inside the chat container (never scrolls the outer viewport)
  useEffect(() => {
    if (isOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Hide CoachAssistant completely while WorkoutPlayer is active
  if (activeSession) return null;

  const quickPrompts = [
    { label: "Push-Up Mastery", query: "How do women build push-up strength?" },
    { label: "Cinch Waistline", query: "How to cinch waistline with stomach vacuum?" },
    { label: "Hourglass Glutes", query: "Best exercises for side hips and glute lift?" },
    { label: "Fix Posture", query: "Fix forward shoulders and posture" },
    { label: "Bustline Lift", query: "How to firm and lift bustline?" },
    { label: "Lower Belly Pooch", query: "Fix lower belly pooch and pelvic tilt" },
    { label: "Cycle Fueling", query: "How to cycle sync my workouts and nutrition?" }
  ];

  const handleSend = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    haptics.light();
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const q = query.toLowerCase();
      let reply = "";

      if (q.includes("pushup") || q.includes("push-up") || q.includes("tricep") || q.includes("arm") || q.includes("upper body")) {
        reply = HER_KNOWLEDGE.pushup;
      } else if (q.includes("waist") || q.includes("tummy") || q.includes("vacuum") || q.includes("stomach") || q.includes("corset")) {
        reply = HER_KNOWLEDGE.waist;
      } else if (q.includes("glute") || q.includes("booty") || q.includes("hip") || q.includes("hourglass")) {
        reply = HER_KNOWLEDGE.booty;
      } else if (q.includes("posture") || q.includes("hunch") || q.includes("back") || q.includes("spine") || q.includes("neck")) {
        reply = HER_KNOWLEDGE.posture;
      } else if (q.includes("bust") || q.includes("breast") || q.includes("chest") || q.includes("firm")) {
        reply = HER_KNOWLEDGE.bust;
      } else if (q.includes("pooch") || q.includes("lower belly") || q.includes("tilt") || q.includes("dead bug")) {
        reply = HER_KNOWLEDGE.pooch;
      } else if (q.includes("cycle") || q.includes("period") || q.includes("hormone") || q.includes("fuel") || q.includes("food") || q.includes("protein")) {
        reply = HER_KNOWLEDGE.cycle;
      } else if (q.includes("routine") || q.includes("program") || q.includes("plan") || q.includes("workout")) {
        const progLines = PROGRAMS.map((p) => `• **${p.n}** (${p.wks}): ${p.focus}`).join("\n");
        reply = `**FORGE HER Structured Programs (${PROGRAMS.length} Plans · ${WORKOUTS.length} Guided Workouts):**\n${progLines}\nExplore the **Programs** tab to start right away or build a custom routine from all **${EXDB.length} movements**.`;
      } else {
        reply = `**Coach HER Guidance:**
ForgeHer combines **${EXDB.length} biomechanical movements**, **${SKILLS.length} progressive sculpt ladders**, and **${PROGRAMS.length} structured programs** built around TVA core control, glute medius shaping, and upright posture.
Try asking about:
• "How to do stomach vacuums for a smaller waist"
• "Best exercises for side hips and glute lift"
• "How to build push-up strength"
• "Cycle-synced nutrition and macros"`;
      }

      setMessages((prev) => [...prev, { role: "coach", text: reply }]);
      setIsTyping(false);
      haptics.success();
    }, 350);
  };

  return (
    <>
      {/* Floating Coach Launcher (compact circular FAB on mobile via globals.css) */}
      <button
        type="button"
        className="coach-launcher-btn"
        onClick={() => {
          haptics.light();
          setIsOpen((prev) => !prev);
        }}
        aria-label="Open Coach HER"
      >
        <svg className="coach-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <span className="coach-label">Coach HER</span>
      </button>

      {/* Slide-Up Chat Drawer Modal */}
      {isOpen && (
        <div
          className="ov show"
          style={{ zIndex: 1200, alignItems: "flex-end", padding: "12px" }}
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Coach HER Chat"
        >
          <div
            className="sheet"
            style={{
              maxWidth: "480px",
              height: "min(82vh, 660px)",
              display: "flex",
              flexDirection: "column",
              padding: "16px",
              overflow: "hidden"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid var(--ln)",
                paddingBottom: "12px"
              }}
            >
              <div>
                <b style={{ fontSize: "16px", color: "var(--tx)", display: "block" }}>
                  Coach HER
                </b>
                <span style={{ fontSize: "11.5px", color: "var(--mut)" }}>
                  Feminine Biomechanics & Aesthetics Guide
                </span>
              </div>
              <button
                type="button"
                className="xbtn"
                onClick={() => setIsOpen(false)}
                aria-label="Close Coach HER"
              >
                ✕
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div
              style={{
                display: "flex",
                gap: "6px",
                overflowX: "auto",
                padding: "10px 0 8px",
                scrollbarWidth: "none",
                flexShrink: 0
              }}
            >
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  style={{
                    whiteSpace: "nowrap",
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "6px 12px",
                    borderRadius: "999px",
                    background: "rgba(244, 108, 162, 0.09)",
                    border: "1px solid rgba(244, 108, 162, 0.3)",
                    color: "var(--tx)",
                    flexShrink: 0
                  }}
                  onClick={() => handleSend(p.query)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Scrollable Messages Area */}
            <div
              ref={messagesContainerRef}
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "8px 2px",
                display: "flex",
                flexDirection: "column",
                gap: "10px"
              }}
            >
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "88%",
                    background:
                      m.role === "user"
                        ? "linear-gradient(135deg, var(--acc) 0%, var(--acc2) 100%)"
                        : "rgba(255, 255, 255, 0.04)",
                    color: m.role === "user" ? "#0c0a0f" : "var(--tx-dim)",
                    border: m.role === "user" ? "none" : "1px solid var(--ln)",
                    borderRadius:
                      m.role === "user"
                        ? "14px 14px 3px 14px"
                        : "14px 14px 14px 3px",
                    padding: "11px 13px",
                    fontSize: "13px",
                    lineHeight: 1.5,
                    fontWeight: m.role === "user" ? 700 : 400
                  }}
                >
                  {m.role === "user" ? m.text : renderMessageContent(m.text)}
                </div>
              ))}

              {isTyping && (
                <div
                  style={{
                    alignSelf: "flex-start",
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid var(--ln)",
                    borderRadius: "14px 14px 14px 3px",
                    padding: "9px 13px",
                    fontSize: "12px",
                    color: "var(--mut)"
                  }}
                >
                  Coach HER is typing...
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                display: "flex",
                gap: "8px",
                borderTop: "1px solid var(--ln)",
                paddingTop: "10px",
                flexShrink: 0
              }}
            >
              <input
                type="text"
                className="inp"
                placeholder="Ask about waist, glutes, push-ups, cycle..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{ flex: 1, minWidth: 0 }}
              />
              <button type="submit" className="btn sm" style={{ flexShrink: 0 }}>
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
