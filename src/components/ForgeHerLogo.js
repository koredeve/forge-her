import React from "react";

export default function ForgeHerLogo({ size = "default", showText = true, className = "" }) {
  const isCompact = size === "small";
  const iconSize = isCompact ? 26 : 30;

  return (
    <div
      className={`forge-her-logo ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: isCompact ? "8px" : "9px",
        textDecoration: "none",
        userSelect: "none",
        whiteSpace: "nowrap"
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="herPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF9EC4" />
            <stop offset="55%" stopColor="#F46CA2" />
            <stop offset="100%" stopColor="#D94B87" />
          </linearGradient>
          <linearGradient id="herGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5D98E" />
            <stop offset="100%" stopColor="#E7C268" />
          </linearGradient>
        </defs>

        <path
          d="M24 5C26 12 37 14 37 25C37 32 30.5 39 24 43C17.5 39 11 32 11 25C11 14 22 12 24 5Z"
          fill="rgba(244, 108, 162, 0.12)"
          stroke="url(#herPinkGrad)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 10C25.5 15 31 18 31 26C31 30.5 28 34 24 36C20 34 17 30.5 17 26C17 18 22.5 15 24 10Z"
          fill="url(#herPinkGrad)"
        />
        <path d="M24 21L26.5 25L24 29L21.5 25L24 21Z" fill="url(#herGoldGrad)" />
        <circle cx="24" cy="11.5" r="1.5" fill="#F5D98E" />
      </svg>

      {showText && (
        <span
          style={{
            fontFamily: "var(--font-display), sans-serif",
            fontWeight: 800,
            fontSize: isCompact ? "17px" : "19px",
            letterSpacing: "-0.03em",
            lineHeight: 1,
            display: "inline-flex",
            alignItems: "baseline",
            gap: "3px",
            color: "var(--tx)"
          }}
        >
          <span>FORGE</span>
          <span style={{ color: "var(--acc)" }}>HER</span>
          <span style={{ color: "var(--acc-gold)" }}>.</span>
        </span>
      )}
    </div>
  );
}
