"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFitness } from "@/context/FitnessContext";
import { haptics } from "@/lib/haptics";

export default function FlexCardModal({ isOpen, onClose, data }) {
  const { user } = useAuth();
  const { showToast } = useFitness();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const athleteName = data?.athleteName || user?.displayName || user?.email?.split("@")[0] || "FORGE HER Athlete";
  const title = data?.title || "Training Session";
  const streak = data?.streak ?? 1;
  const mins = data?.mins ?? 20;
  const xp = data?.xp ?? 75;
  const masteryPct = data?.masteryPct ?? 0;
  const dateStr = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const drawCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");

    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
    bgGrad.addColorStop(0, "#19131f");
    bgGrad.addColorStop(0.5, "#0c0a0f");
    bgGrad.addColorStop(1, "#07050a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    const radialGrad = ctx.createRadialGradient(540, 580, 40, 540, 580, 620);
    radialGrad.addColorStop(0, "rgba(244, 108, 162, 0.24)");
    radialGrad.addColorStop(1, "rgba(244, 108, 162, 0)");
    ctx.fillStyle = radialGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "rgba(244, 108, 162, 0.45)";
    ctx.lineWidth = 5;
    ctx.strokeRect(60, 60, 960, 1800);

    ctx.font = "800 68px Outfit, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("FORGE HER", 120, 180);

    ctx.fillStyle = "#f46ca2";
    ctx.fillText(".", 495, 180);

    ctx.font = "600 22px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
    ctx.fillText("WAIST CONTROL · GLUTE SHAPE · POSTURE & TONE", 120, 230);

    ctx.font = "600 26px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
    ctx.textAlign = "right";
    ctx.fillText(dateStr, 960, 180);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 270);
    ctx.lineTo(960, 270);
    ctx.stroke();

    ctx.font = "700 24px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "#f46ca2";
    ctx.fillText("SESSION COMPLETE", 120, 440);

    ctx.font = "800 60px Outfit, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(title.slice(0, 26), 120, 530);

    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fillRect(120, 600, 840, 104);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.strokeRect(120, 600, 840, 104);

    ctx.font = "700 34px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(athleteName, 150, 665);

    const statBoxes = [
      { label: "DAILY STREAK", val: `${streak} Days`, col: "#f46ca2" },
      { label: "MAT TIME", val: `${mins} Mins`, col: "#ff9bc2" },
      { label: "ENERGY EARNED", val: `+${xp} XP`, col: "#f4c97a" },
      { label: "SCULPT MASTERY", val: `${masteryPct}%`, col: "#46d39a" }
    ];

    statBoxes.forEach((st, idx) => {
      const bx = 120 + (idx % 2) * 440;
      const by = 780 + Math.floor(idx / 2) * 260;

      ctx.fillStyle = "rgba(20, 17, 24, 0.9)";
      ctx.fillRect(bx, by, 400, 220);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 400, 220);

      ctx.font = "700 22px Plus Jakarta Sans, sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillText(st.label, bx + 32, by + 76);

      ctx.font = "800 50px Outfit, sans-serif";
      ctx.fillStyle = st.col;
      ctx.fillText(st.val, bx + 32, by + 158);
    });

    ctx.fillStyle = "rgba(244, 108, 162, 0.08)";
    ctx.fillRect(120, 1420, 840, 180);
    ctx.strokeStyle = "rgba(244, 108, 162, 0.35)";
    ctx.strokeRect(120, 1420, 840, 180);

    ctx.font = "italic 600 32px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Strength, Grace & Silhouette.", 160, 1500);
    ctx.fillText("Sculpted from within.", 160, 1552);

    ctx.font = "600 26px Plus Jakarta Sans, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    ctx.textAlign = "center";
    ctx.fillText("FORGE HER", 540, 1780);

    return canvas;
  };

  const handleDownload = () => {
    haptics.light();
    setIsGenerating(true);
    try {
      const canvas = drawCanvas();
      const link = document.createElement("a");
      link.download = `FORGE_HER_${title.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Flex card downloaded.");
      haptics.success();
    } catch {
      showToast("Could not generate flex card.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = async () => {
    haptics.light();
    setIsGenerating(true);
    try {
      const canvas = drawCanvas();
      canvas.toBlob(async (blob) => {
        try {
          if (!blob) {
            showToast("Could not prepare share image.");
            return;
          }
          const file = new File([blob], "FORGE_HER_Achievement.png", { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: `FORGE HER · ${title}`,
              text: `Completed ${title} on FORGE HER! Streak: ${streak} days · Mastery: ${masteryPct}%`
            });
            haptics.success();
          } else if (navigator.share) {
            await navigator.share({
              title: `FORGE HER · ${title}`,
              text: `Completed ${title} on FORGE HER! Streak: ${streak} days · Mastery: ${masteryPct}%`
            });
            haptics.success();
          } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(
              `Completed ${title} on FORGE HER! Streak: ${streak} days · Mastery: ${masteryPct}%`
            );
            showToast("Summary copied to clipboard.");
            haptics.success();
          } else {
            showToast("Use Download PNG to save your card.");
          }
        } catch {
          // User canceled native share sheet
        } finally {
          setIsGenerating(false);
        }
      });
    } catch {
      setIsGenerating(false);
    }
  };

  return (
    <div className="ov show" style={{ zIndex: 1300 }} onClick={onClose} role="dialog" aria-modal="true" aria-label="Share Flex Card">
      <div
        className="sheet"
        style={{ maxWidth: "420px", padding: "20px", textAlign: "center" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <b style={{ fontSize: "15px", color: "var(--acc)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Flex Story Card
          </b>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close flex card modal">
            ✕
          </button>
        </div>

        {/* Visual Story Preview */}
        <div
          style={{
            background: "linear-gradient(135deg, #1b1420 0%, #0e0b12 100%)",
            border: "1.5px solid rgba(244, 108, 162, 0.35)",
            borderRadius: "16px",
            padding: "20px",
            textAlign: "left",
            marginBottom: "16px"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "20px", fontWeight: 800, color: "var(--tx)", fontFamily: "var(--font-display)" }}>
              FORGE HER<span style={{ color: "var(--acc)" }}>.</span>
            </span>
            <span className="mono-num mut" style={{ fontSize: "11px" }}>{dateStr}</span>
          </div>

          <div style={{ margin: "14px 0 10px" }}>
            <span className="kicker-text" style={{ fontSize: "10px" }}>SESSION COMPLETE</span>
            <h2 style={{ fontSize: "20px", color: "var(--tx)", margin: "4px 0 2px" }}>{title}</h2>
            <span style={{ fontSize: "13px", color: "var(--tx-dim)" }}>{athleteName}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "14px" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10px", color: "var(--mut)", display: "block" }}>STREAK</span>
              <b className="mono-num" style={{ fontSize: "15px", color: "var(--acc)" }}>{streak} Days</b>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10px", color: "var(--mut)", display: "block" }}>MAT TIME</span>
              <b className="mono-num" style={{ fontSize: "15px", color: "var(--acc2)" }}>{mins} Mins</b>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10px", color: "var(--mut)", display: "block" }}>XP EARNED</span>
              <b className="mono-num" style={{ fontSize: "15px", color: "var(--acc-gold)" }}>+{xp} XP</b>
            </div>
            <div style={{ background: "rgba(255,255,255,0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10px", color: "var(--mut)", display: "block" }}>MASTERY</span>
              <b className="mono-num" style={{ fontSize: "15px", color: "var(--ok)" }}>{masteryPct}%</b>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            type="button"
            className="btn"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={handleShare}
            disabled={isGenerating}
          >
            {isGenerating ? "Preparing..." : "Share Story Card"}
          </button>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <button
              type="button"
              className="btn gh sm"
              style={{ justifyContent: "center" }}
              onClick={handleDownload}
              disabled={isGenerating}
            >
              Download PNG
            </button>
            <button
              type="button"
              className="btn gh sm"
              style={{ justifyContent: "center" }}
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
