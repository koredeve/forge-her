"use client";
import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EXDB, CATS } from "@/data/db";
import { filterExercises } from "@/lib/fitnessLogic";
import { getExerciseMuscles } from "@/lib/muscleMap";
import ExerciseModal from "@/components/ExerciseModal";

function LibraryContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("cat") || "all";

  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [query, setQuery] = useState("");
  const [selectedEx, setSelectedEx] = useState(null);

  const filtered = filterExercises(EXDB, { category: selectedCat, query });

  const clearFilters = () => {
    setSelectedCat("all");
    setQuery("");
  };

  return (
    <div className="vw active" id="v-library">
      <div style={{ marginBottom: "20px" }}>
        <span className="kicker-text">FEMININE BIOMECHANICS CATALOG</span>
        <h1 className="pg" style={{ margin: "4px 0 8px" }}>
          Movement <em>Library</em>
        </h1>
        <p className="sub" style={{ margin: 0 }}>
          All {EXDB.length} targeted bodyweight movements for waist tightening, hourglass glutes, upper-body tone, bustline lift, and posture. Open any movement for HD video, anatomical muscle activation maps, and cues.
        </p>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="card" style={{ padding: "16px", marginBottom: "22px" }}>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
          <label htmlFor="library-search" className="sr-only" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}>
            Search exercises
          </label>
          <input
            id="library-search"
            type="search"
            className="inp"
            placeholder="Search by exercise, muscle (e.g. gluteus medius, TVA, triceps), or equipment..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: "1 1 240px" }}
          />
          {(query || selectedCat !== "all") && (
            <button type="button" className="btn gh sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
          <span className="mut sm mono-num" style={{ whiteSpace: "nowrap" }}>
            {filtered.length} of {EXDB.length} movements
          </span>
        </div>

        <div className="filters" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`fbtn ${selectedCat === "all" ? "on" : ""}`}
            onClick={() => setSelectedCat("all")}
          >
            All ({EXDB.length})
          </button>
          {Object.entries(CATS).map(([k, v]) => {
            const count = EXDB.filter((ex) => ex.cat === k).length;
            if (count === 0) return null;
            return (
              <button
                key={k}
                type="button"
                className={`fbtn ${selectedCat === k ? "on" : ""}`}
                onClick={() => setSelectedCat(k)}
              >
                {v.n} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "36px 20px" }}>
          <h2 style={{ fontSize: "18px", marginBottom: "8px" }}>No matching movements</h2>
          <p className="mut sm" style={{ marginBottom: "16px" }}>
            Try searching by muscle group (glutes, obliques, triceps, rhomboids) or clear the active category filter.
          </p>
          <button type="button" className="btn btn-primary sm" onClick={clearFilters}>
            Show all {EXDB.length} movements
          </button>
        </div>
      ) : (
        <div className="g3">
          {filtered.map((e) => {
            const muscleInfo = getExerciseMuscles(e.id);
            return (
              <article
                key={e.id}
                className="card"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}
              >
                <div>
                  <div className="meta-inline" style={{ marginBottom: "6px" }}>
                    <span style={{ color: CATS[e.cat]?.c || "var(--acc)", fontWeight: 600 }}>
                      {CATS[e.cat]?.n}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Level {e.lv}</span>
                    <span aria-hidden="true">·</span>
                    <span>{e.eq}</span>
                  </div>

                  <h2 style={{ fontSize: "17px", fontWeight: 700, margin: "0 0 6px", color: "var(--tx)" }}>
                    {e.n}
                  </h2>

                  <p className="sm" style={{ color: "var(--acc-warm)", margin: "0 0 8px", fontWeight: 500 }}>
                    Primary: {muscleInfo.primaryLabels.join(" · ")}
                  </p>

                  <p className="mut sm" style={{ margin: 0, lineHeight: 1.5 }}>
                    {e.d}
                  </p>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: "1px solid var(--ln)" }}>
                  <span className="mut sm mono-num">{e.cu?.length || 0} form cues</span>
                  <button
                    type="button"
                    className="btn gh sm"
                    style={{ borderColor: "rgba(244, 108, 162, 0.35)", color: "var(--acc)" }}
                    onClick={() => setSelectedEx(e)}
                  >
                    Form & Muscle Map
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ExerciseModal
        exercise={selectedEx}
        onClose={() => setSelectedEx(null)}
        onSelectExercise={(ex) => setSelectedEx(ex)}
      />
    </div>
  );
}

export default function Library() {
  return (
    <Suspense fallback={<div className="mut sm" style={{ padding: "40px", textAlign: "center" }}>Loading movement library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
