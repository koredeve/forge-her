"use client";
import React from "react";
import { getExerciseMuscles } from "@/lib/muscleMap";

const PRIMARY_FILL = "#f46ca2";
const PRIMARY_STROKE = "#ff9fc5";
const SECONDARY_FILL = "rgba(245, 174, 147, 0.55)";
const SECONDARY_STROKE = "#f5ae93";
const INACTIVE_FILL = "rgba(255, 255, 255, 0.06)";
const INACTIVE_STROKE = "rgba(255, 255, 255, 0.14)";

export default function MuscleActivationMap({ exerciseId }) {
  const { primaryIds, secondaryIds, primaryLabels, secondaryLabels } = getExerciseMuscles(exerciseId);

  const primarySet = new Set(primaryIds);
  const secondarySet = new Set(secondaryIds);

  const getStyle = (muscleId) => {
    if (primarySet.has(muscleId)) {
      return {
        fill: PRIMARY_FILL,
        stroke: PRIMARY_STROKE,
        strokeWidth: 1.2
      };
    }
    if (secondarySet.has(muscleId)) {
      return {
        fill: SECONDARY_FILL,
        stroke: SECONDARY_STROKE,
        strokeWidth: 1
      };
    }
    return {
      fill: INACTIVE_FILL,
      stroke: INACTIVE_STROKE,
      strokeWidth: 0.75
    };
  };

  return (
    <div
      style={{
        marginTop: "16px",
        padding: "14px",
        borderRadius: "14px",
        border: "1px solid var(--ln)",
        background: "rgba(255, 255, 255, 0.02)"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
        <b style={{ fontSize: "12.5px", color: "var(--tx)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
          Muscle Activation Map
        </b>
        <div style={{ display: "flex", gap: "12px", fontSize: "11px", color: "var(--mut)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "9px", height: "9px", borderRadius: "2px", background: PRIMARY_FILL, display: "inline-block" }} />
            Primary
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "9px", height: "9px", borderRadius: "2px", background: SECONDARY_STROKE, opacity: 0.75, display: "inline-block" }} />
            Secondary
          </span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "14px", alignItems: "center" }}>
        {/* Front & Back Silhouettes */}
        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", gap: "10px", padding: "6px 0" }}>
          {/* FRONT VIEW */}
          <div style={{ textAlign: "center" }}>
            <svg width="96" height="196" viewBox="0 0 100 210" role="img" aria-label="Front muscle activation diagram">
              {/* Head & Neck */}
              <circle cx="50" cy="18" r="10" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.16)" strokeWidth="0.9" />
              <rect x="46" y="28" width="8" height="7" rx="3" fill="rgba(255,255,255,0.06)" />

              {/* Shoulders (Deltoids) */}
              <ellipse cx="29" cy="44" rx="7" ry="8" data-muscle="shoulders" {...getStyle("shoulders")} />
              <ellipse cx="71" cy="44" rx="7" ry="8" data-muscle="shoulders" {...getStyle("shoulders")} />

              {/* Chest (Pectorals) */}
              <path d="M35 38 Q50 35 65 38 L63 54 Q50 58 37 54 Z" data-muscle="chest" {...getStyle("chest")} />

              {/* Biceps / Arms */}
              <rect x="19" y="51" width="8" height="36" rx="4" data-muscle="biceps" {...getStyle("biceps")} />
              <rect x="73" y="51" width="8" height="36" rx="4" data-muscle="biceps" {...getStyle("biceps")} />

              {/* Obliques (Waistline) */}
              <path d="M37 56 L42 56 L41 90 L35 88 Q36 72 37 56 Z" data-muscle="obliques" {...getStyle("obliques")} />
              <path d="M63 56 L58 56 L59 90 L65 88 Q64 72 63 56 Z" data-muscle="obliques" {...getStyle("obliques")} />

              {/* Transverse Abdominis (Deep Core Band) */}
              <rect x="40" y="75" width="20" height="16" rx="5" data-muscle="tva" {...getStyle("tva")} />

              {/* Rectus Abdominis (Abs) */}
              <rect x="43" y="56" width="14" height="22" rx="4" data-muscle="abs" {...getStyle("abs")} />

              {/* Hip Flexors & Pelvic Floor */}
              <path d="M35 90 Q50 94 65 90 L62 104 Q50 110 38 104 Z" data-muscle="hipFlexors" {...getStyle("hipFlexors")} />

              {/* Quads */}
              <path d="M34 104 L46 106 L44 152 L34 150 Z" data-muscle="quads" {...getStyle("quads")} />
              <path d="M66 104 L54 106 L56 152 L66 150 Z" data-muscle="quads" {...getStyle("quads")} />

              {/* Inner Thighs (Adductors) */}
              <path d="M46 107 L49 107 L47 146 L44 146 Z" data-muscle="adductors" {...getStyle("adductors")} />
              <path d="M54 107 L51 107 L53 146 L56 146 Z" data-muscle="adductors" {...getStyle("adductors")} />

              {/* Lower Legs / Shins */}
              <rect x="36" y="155" width="8" height="44" rx="4" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />
              <rect x="56" y="155" width="8" height="44" rx="4" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />
            </svg>
            <div style={{ fontSize: "10.5px", color: "var(--mut)", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: "2px" }}>
              Front
            </div>
          </div>

          {/* BACK VIEW */}
          <div style={{ textAlign: "center" }}>
            <svg width="96" height="196" viewBox="0 0 100 210" role="img" aria-label="Back muscle activation diagram">
              {/* Head & Neck */}
              <circle cx="50" cy="18" r="10" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.16)" strokeWidth="0.9" />
              <rect x="46" y="28" width="8" height="7" rx="3" fill="rgba(255,255,255,0.06)" />

              {/* Upper Back (Rhomboids & Lower Traps) */}
              <path d="M35 37 L65 37 L58 63 L42 63 Z" data-muscle="upperBack" {...getStyle("upperBack")} />

              {/* Lats (Mid-Back) */}
              <path d="M33 44 L41 62 L39 80 L34 72 Z" data-muscle="lats" {...getStyle("lats")} />
              <path d="M67 44 L59 62 L61 80 L66 72 Z" data-muscle="lats" {...getStyle("lats")} />

              {/* Triceps */}
              <rect x="19" y="45" width="8" height="36" rx="4" data-muscle="triceps" {...getStyle("triceps")} />
              <rect x="73" y="45" width="8" height="36" rx="4" data-muscle="triceps" {...getStyle("triceps")} />

              {/* Spinal Erectors & Lower Back */}
              <rect x="42" y="64" width="16" height="24" rx="5" data-muscle="erectors" {...getStyle("erectors")} />

              {/* Gluteus Medius (Side Hips / Upper Shelf) */}
              <path d="M32 89 Q37 86 42 91 L39 104 Q32 100 32 89 Z" data-muscle="gluteMed" {...getStyle("gluteMed")} />
              <path d="M68 89 Q63 86 58 91 L61 104 Q68 100 68 89 Z" data-muscle="gluteMed" {...getStyle("gluteMed")} />

              {/* Gluteus Maximus */}
              <ellipse cx="43" cy="102" rx="8.5" ry="11" data-muscle="gluteMax" {...getStyle("gluteMax")} />
              <ellipse cx="57" cy="102" rx="8.5" ry="11" data-muscle="gluteMax" {...getStyle("gluteMax")} />

              {/* Hamstrings */}
              <path d="M35 114 L47 114 L45 153 L36 153 Z" data-muscle="hamstrings" {...getStyle("hamstrings")} />
              <path d="M53 114 L65 114 L64 153 L55 153 Z" data-muscle="hamstrings" {...getStyle("hamstrings")} />

              {/* Calves */}
              <ellipse cx="40" cy="172" rx="5" ry="15" data-muscle="calves" {...getStyle("calves")} />
              <ellipse cx="60" cy="172" rx="5" ry="15" data-muscle="calves" {...getStyle("calves")} />
            </svg>
            <div style={{ fontSize: "10.5px", color: "var(--mut)", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: "2px" }}>
              Back
            </div>
          </div>
        </div>

        {/* Exact Muscle Targets Breakdown */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <div style={{ fontSize: "11px", color: "var(--acc)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>
              Primary Targets
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "4px", margin: 0, padding: 0 }}>
              {primaryLabels.map((label) => (
                <li key={label} style={{ fontSize: "13px", color: "var(--tx)", fontWeight: 600 }}>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {secondaryLabels.length > 0 && (
            <div>
              <div style={{ fontSize: "11px", color: "var(--acc-warm)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>
                Secondary Stabilizers
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "3px", margin: 0, padding: 0 }}>
                {secondaryLabels.map((label) => (
                  <li key={label} style={{ fontSize: "12.5px", color: "var(--mut)" }}>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
