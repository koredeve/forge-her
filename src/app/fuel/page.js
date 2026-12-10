"use client";
import React, { useState, useMemo } from "react";
import {
  FUEL_GOALS,
  TRAINING_FREQUENCIES,
  DEFAULT_FUEL_INPUT,
  calculateDailyFuel,
  kgToLb,
  lbToKg
} from "@/lib/fuelCalculator";
import { haptics } from "@/lib/haptics";

export default function FuelPage() {
  const [unit, setUnit] = useState(DEFAULT_FUEL_INPUT.unit); // "kg" | "lb"
  const [weightKg, setWeightKg] = useState(DEFAULT_FUEL_INPUT.weightKg);
  const [heightCm, setHeightCm] = useState(DEFAULT_FUEL_INPUT.heightCm);
  const [age, setAge] = useState(DEFAULT_FUEL_INPUT.age);
  const [goal, setGoal] = useState(DEFAULT_FUEL_INPUT.goal);
  const [frequency, setFrequency] = useState(DEFAULT_FUEL_INPUT.frequency);
  const [activePhase, setActivePhase] = useState(DEFAULT_FUEL_INPUT.phase); // "follicular" | "luteal"

  const displayedWeight = unit === "kg" ? weightKg : kgToLb(weightKg);

  const handleWeightChange = (rawVal) => {
    const num = Number(rawVal);
    if (!Number.isFinite(num) || num <= 0) return;
    if (unit === "kg") {
      setWeightKg(Math.round(num * 10) / 10);
    } else {
      setWeightKg(lbToKg(num));
    }
  };

  const switchUnit = (nextUnit) => {
    if (nextUnit === unit) return;
    haptics.light();
    setUnit(nextUnit);
  };

  const fuel = useMemo(
    () =>
      calculateDailyFuel({
        unit,
        weightKg,
        heightCm,
        age,
        goal,
        frequency,
        phase: activePhase
      }),
    [unit, weightKg, heightCm, age, goal, frequency, activePhase]
  );

  return (
    <div className="vw active" id="v-fuel">
      {/* Banner */}
      <div
        style={{
          position: "relative",
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid var(--ln)",
          marginBottom: "24px",
          height: "200px",
          background: "#141118"
        }}
      >
        <img
          src="/banners/fuel.jpg"
          alt="Feminine Nutrition and Cycle Syncing"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.42
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(12, 10, 15, 0.25) 0%, rgba(12, 10, 15, 0.94) 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "20px 24px"
          }}
        >
          <span className="kicker-text" style={{ marginBottom: "4px" }}>
            FEMININE FUEL & CYCLE SYNCING
          </span>
          <h1 className="pg" style={{ margin: 0, fontSize: "clamp(24px, 4vw, 32px)" }}>
            Fuel for <em>Silhouette & Tone</em>
          </h1>
        </div>
      </div>

      <p className="sub" style={{ maxWidth: "640px", marginBottom: "24px" }}>
        Dial in hormone-supportive protein, balanced carbs, healthy fats, and anti-bloat hydration tailored to female physiology and cycle phase.
      </p>

      {/* Interactive Daily Fuel & Macro Calculator */}
      <div className="card" style={{ padding: "20px", marginBottom: "28px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
          <div>
            <span className="kicker-text">FEMALE-TAILORED CALCULATOR</span>
            <h2 style={{ fontSize: "20px", margin: "2px 0 0" }}>Daily Fuel & Macro Targets</h2>
          </div>

          <div className="segmented" style={{ width: "auto", maxWidth: "100%" }} role="group" aria-label="Weight unit toggle">
            <button
              type="button"
              className={unit === "kg" ? "on" : ""}
              aria-pressed={unit === "kg"}
              onClick={() => switchUnit("kg")}
            >
              Metric (kg)
            </button>
            <button
              type="button"
              className={unit === "lb" ? "on" : ""}
              aria-pressed={unit === "lb"}
              onClick={() => switchUnit("lb")}
            >
              Imperial (lb)
            </button>
          </div>
        </div>

        {/* Inputs Row */}
        <div className="grid g3" style={{ marginBottom: "16px" }}>
          <div>
            <label htmlFor="fuel-weight" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", fontWeight: 600, marginBottom: "5px" }}>
              Weight ({unit})
            </label>
            <input
              id="fuel-weight"
              type="number"
              min={unit === "kg" ? 35 : 77}
              max={unit === "kg" ? 180 : 396}
              step="0.5"
              className="inp mono-num"
              value={displayedWeight}
              onChange={(e) => handleWeightChange(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="fuel-height" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", fontWeight: 600, marginBottom: "5px" }}>
              Height (cm)
            </label>
            <input
              id="fuel-height"
              type="number"
              min={130}
              max={210}
              className="inp mono-num"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value) || 165)}
            />
          </div>

          <div>
            <label htmlFor="fuel-age" style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", fontWeight: 600, marginBottom: "5px" }}>
              Age (years)
            </label>
            <input
              id="fuel-age"
              type="number"
              min={16}
              max={80}
              className="inp mono-num"
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 28)}
            />
          </div>
        </div>

        {/* Goal & Training Frequency Selectors */}
        <div className="grid g2" style={{ marginBottom: "20px" }}>
          <div>
            <span style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", fontWeight: 600, marginBottom: "6px" }}>
              Sculpt Goal
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}>
              {Object.values(FUEL_GOALS).map((g) => {
                const active = goal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setGoal(g.id);
                    }}
                    style={{
                      padding: "9px 6px",
                      borderRadius: "10px",
                      border: active ? "1px solid var(--acc)" : "1px solid var(--ln)",
                      background: active ? "rgba(244, 108, 162, 0.14)" : "rgba(255,255,255,0.02)",
                      color: active ? "var(--acc)" : "var(--tx-dim)",
                      fontSize: "12px",
                      fontWeight: 700,
                      textAlign: "center"
                    }}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
            <p className="mut sm" style={{ marginTop: "6px", fontSize: "12px" }}>
              {FUEL_GOALS[goal]?.subtitle}
            </p>
          </div>

          <div>
            <span style={{ display: "block", fontSize: "11.5px", color: "var(--mut)", fontWeight: 600, marginBottom: "6px" }}>
              Weekly Training Frequency
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}>
              {Object.values(TRAINING_FREQUENCIES).map((f) => {
                const active = frequency === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      haptics.light();
                      setFrequency(f.id);
                    }}
                    style={{
                      padding: "9px 6px",
                      borderRadius: "10px",
                      border: active ? "1px solid var(--acc)" : "1px solid var(--ln)",
                      background: active ? "rgba(244, 108, 162, 0.14)" : "rgba(255,255,255,0.02)",
                      color: active ? "var(--acc)" : "var(--tx-dim)",
                      fontSize: "12px",
                      fontWeight: 700,
                      textAlign: "center"
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <p className="mut sm" style={{ marginTop: "6px", fontSize: "12px" }}>
              Cycle phase sync: {activePhase === "luteal" ? "Luteal (+120 kcal & +0.25L water applied)" : "Follicular baseline applied"}
            </p>
          </div>
        </div>

        {/* Calculated Results */}
        <div className="grid g4" style={{ marginBottom: "16px" }}>
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "14px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Daily Calories
            </span>
            <div className="mono-num" style={{ fontSize: "24px", fontWeight: 800, color: "var(--acc-gold)", marginTop: "4px" }}>
              {fuel.calories} <span style={{ fontSize: "12px", fontWeight: 600 }}>kcal</span>
            </div>
            <span className="mut sm" style={{ fontSize: "11px" }}>BMR {fuel.bmr} · TDEE {fuel.tdee}</span>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "14px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Lean Protein
            </span>
            <div className="mono-num" style={{ fontSize: "24px", fontWeight: 800, color: "var(--acc)", marginTop: "4px" }}>
              {fuel.proteinG}g
            </div>
            <span className="mut sm" style={{ fontSize: "11px" }}>{fuel.proteinPct}% · Range {fuel.proteinRange.min}–{fuel.proteinRange.max}g</span>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "14px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Carbs & Fiber
            </span>
            <div className="mono-num" style={{ fontSize: "24px", fontWeight: 800, color: "var(--ok)", marginTop: "4px" }}>
              {fuel.carbsG}g
            </div>
            <span className="mut sm" style={{ fontSize: "11px" }}>{fuel.carbsPct}% · {fuel.fiberG}g fiber</span>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--ln)", borderRadius: "12px", padding: "14px" }}>
            <span className="mut sm" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Fats & Hydration
            </span>
            <div className="mono-num" style={{ fontSize: "24px", fontWeight: 800, color: "var(--acc-warm)", marginTop: "4px" }}>
              {fuel.fatG}g <span style={{ fontSize: "13px", color: "var(--tx-dim)" }}>· {fuel.waterLiters}L</span>
            </div>
            <span className="mut sm" style={{ fontSize: "11px" }}>{fuel.fatPct}% fats · ~{fuel.waterOz} oz water</span>
          </div>
        </div>

        {/* Macro Split Bar */}
        <div>
          <div style={{ display: "flex", height: "10px", borderRadius: "99px", overflow: "hidden", background: "rgba(255,255,255,0.06)" }}>
            <div style={{ width: `${fuel.proteinPct}%`, background: "var(--acc)" }} title={`Protein ${fuel.proteinPct}%`} />
            <div style={{ width: `${fuel.carbsPct}%`, background: "var(--ok)" }} title={`Carbs ${fuel.carbsPct}%`} />
            <div style={{ width: `${fuel.fatPct}%`, background: "var(--acc-warm)" }} title={`Healthy Fats ${fuel.fatPct}%`} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginTop: "8px", fontSize: "12px", color: "var(--mut)" }}>
            <span><strong style={{ color: "var(--acc)" }}>Protein</strong> {fuel.proteinG}g ({fuel.proteinPct}%)</span>
            <span><strong style={{ color: "var(--ok)" }}>Carbs</strong> {fuel.carbsG}g ({fuel.carbsPct}%)</span>
            <span><strong style={{ color: "var(--acc-warm)" }}>Healthy Fats</strong> {fuel.fatG}g ({fuel.fatPct}%)</span>
          </div>
        </div>
      </div>

      {/* Cycle-Synced Nutrition Switcher (Unlocked for all users) */}
      <div className="card" style={{ padding: "20px", marginBottom: "28px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
          <div>
            <span className="kicker-text">HORMONAL HARMONY</span>
            <h2 style={{ fontSize: "19px", margin: "2px 0 0" }}>Cycle-Synced Training & Nutrition</h2>
          </div>

          <div className="segmented" style={{ width: "auto", maxWidth: "100%" }} role="group" aria-label="Cycle phase switcher">
            <button
              type="button"
              className={activePhase === "follicular" ? "on" : ""}
              aria-pressed={activePhase === "follicular"}
              onClick={() => {
                haptics.light();
                setActivePhase("follicular");
              }}
            >
              Follicular (Days 1–14)
            </button>
            <button
              type="button"
              className={activePhase === "luteal" ? "on" : ""}
              aria-pressed={activePhase === "luteal"}
              onClick={() => {
                haptics.light();
                setActivePhase("luteal");
              }}
            >
              Luteal (Days 15–28)
            </button>
          </div>
        </div>

        {activePhase === "follicular" ? (
          <div className="g2">
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "15px", borderRadius: "12px", border: "1px solid var(--ln)" }}>
              <b style={{ color: "var(--acc)", fontSize: "15px" }}>High Energy & Strength Window</b>
              <p className="mut sm" style={{ marginTop: "6px", fontSize: "13px", lineHeight: 1.5 }}>
                Estrogen rises, boosting insulin sensitivity and neuromuscular recovery. Ideal time to push progressive push-up reps, glute ladders, and metabolic sessions.
              </p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "15px", borderRadius: "12px", border: "1px solid var(--ln)" }}>
              <b style={{ color: "var(--ok)", fontSize: "15px" }}>Complex Carbs & Lean Amino Acids</b>
              <p className="mut sm" style={{ marginTop: "6px", fontSize: "13px", lineHeight: 1.5 }}>
                Prioritize oats, quinoa, berries, wild salmon, Greek yogurt, and egg whites. Glycogen storage capacity peaks during this 14-day phase.
              </p>
            </div>
          </div>
        ) : (
          <div className="g2">
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "15px", borderRadius: "12px", border: "1px solid var(--ln)" }}>
              <b style={{ color: "var(--warn)", fontSize: "15px" }}>Higher Metabolic Rate & Recovery (+120 kcal)</b>
              <p className="mut sm" style={{ marginTop: "6px", fontSize: "13px", lineHeight: 1.5 }}>
                Progesterone elevates resting energy expenditure by ~100–200 kcal/day. Shift toward mind-muscle control, posture flows, TVA vacuums, and longer isometric holds.
              </p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "15px", borderRadius: "12px", border: "1px solid var(--ln)" }}>
              <b style={{ color: "var(--acc-warm)", fontSize: "15px" }}>Magnesium, Potassium & Slow Carbs</b>
              <p className="mut sm" style={{ marginTop: "6px", fontSize: "13px", lineHeight: 1.5 }}>
                Avocado, pumpkin seeds, sweet potatoes, dark leafy greens, and +0.25L extra water stabilize blood sugar and flush luteal water retention.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Anti-Bloat Protocol (Unlocked for all users) */}
      <div className="sect" style={{ marginBottom: "14px" }}>
        <h2>The Anti-Bloat Flat Tummy Protocol</h2>
        <span className="mut sm">Daily habits to keep the waistline light and cinched</span>
      </div>

      <div className="grid g3" style={{ marginBottom: "24px" }}>
        <div className="card" style={{ padding: "18px" }}>
          <span className="kicker-text">01 · MORNING</span>
          <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", margin: "4px 0 6px" }}>
            Fasted Morning Vacuum
          </b>
          <p className="mut sm" style={{ fontSize: "13px", lineHeight: 1.5 }}>
            Practice 3 rounds of stomach vacuums before food or coffee. An empty digestive tract allows deepest transverse abdominis retraction.
          </p>
        </div>

        <div className="card" style={{ padding: "18px" }}>
          <span className="kicker-text">02 · ELECTROLYTES</span>
          <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", margin: "4px 0 6px" }}>
            Potassium-Sodium Balance
          </b>
          <p className="mut sm" style={{ fontSize: "13px", lineHeight: 1.5 }}>
            High sodium without potassium retains subcutaneous fluid. Cucumber water, leafy greens, or coconut water quickly restores cellular balance.
          </p>
        </div>

        <div className="card" style={{ padding: "18px" }}>
          <span className="kicker-text">03 · HYDRATION</span>
          <b style={{ fontSize: "15.5px", color: "var(--tx)", display: "block", margin: "4px 0 6px" }}>
            Still Water Over Carbonation
          </b>
          <p className="mut sm" style={{ fontSize: "13px", lineHeight: 1.5 }}>
            Sparkling drinks trap gas against the stomach wall, creating temporary distension. Stick to still water with lemon, ginger, or fresh mint.
          </p>
        </div>
      </div>
    </div>
  );
}
