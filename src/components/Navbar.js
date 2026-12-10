"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { EXDB, SKILLS, PROGRAMS } from "@/data/db";
import ForgeHerLogo from "./ForgeHerLogo";
import { haptics } from "@/lib/haptics";

function TabIcon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  };

  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case "sculpt":
      return (
        <svg {...props}>
          <path d="M12 3v18" />
          <path d="M7 8l5-5 5 5" />
          <path d="M5 15h14" />
        </svg>
      );
    case "library":
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" />
          <path d="M8 7h8" />
          <path d="M8 11h6" />
        </svg>
      );
    case "progress":
      return (
        <svg {...props}>
          <path d="M4 19h16" />
          <path d="M7 15v-4" />
          <path d="M12 15V7" />
          <path d="M17 15v-6" />
        </svg>
      );
    case "fuel":
      return (
        <svg {...props}>
          <path d="M12 3c4.5 3.5 6.5 7 6.5 10.5a6.5 6.5 0 0 1-13 0C5.5 10 7.5 6.5 12 3z" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isPro, trialClaimed, openAuthModal, openProModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const desktopLinks = [
    { href: "/", label: "Home" },
    { href: "/sculpt", label: "Sculpt" },
    { href: "/programs", label: "Programs" },
    { href: "/library", label: "Library" },
    { href: "/progress", label: "Progress" },
    { href: "/timer", label: "Timer" },
    { href: "/fuel", label: "Fuel" }
  ];

  const drawerLinks = [
    { href: "/", label: "Home", desc: "Today's sculpt & guided workouts" },
    { href: "/sculpt", label: "Sculpt Ladders", desc: `${SKILLS.length} progressive mastery trees` },
    { href: "/programs", label: "Programs", desc: `${PROGRAMS.length} roadmaps & custom builder` },
    { href: "/library", label: "Movement Library", desc: `${EXDB.length} exercises & muscle maps` },
    { href: "/progress", label: "Progress & PRs", desc: "7-day activity & 5 max tests" },
    { href: "/timer", label: "Interval Timer", desc: "Work/rest cadence & chimes" },
    { href: "/fuel", label: "Fuel & Cycle", desc: "Macro calculator & phase guide" },
    { href: "/profile", label: "Profile", desc: "Account sync & membership" }
  ];

  const bottomTabs = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/sculpt", label: "Sculpt", icon: "sculpt" },
    { href: "/library", label: "Library", icon: "library" },
    { href: "/progress", label: "Progress", icon: "progress" },
    { href: "/fuel", label: "Fuel", icon: "fuel" }
  ];

  const toggleMenu = () => {
    haptics.light();
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header>
        <div className="nav">
          {/* Zone 1: Brand Wordmark */}
          <Link href="/" className="logo-link" onClick={closeMenu} aria-label="FORGE HER Home">
            <ForgeHerLogo size="default" />
          </Link>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="desktop-links" aria-label="Primary Navigation">
            {desktopLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`navlink ${pathname === l.href ? "on" : ""}`}
                onClick={() => haptics.light()}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Account / Mobile Menu */}
          <div className="nav-actions">
            <div className="desktop-user">
              {user ? (
                <Link
                  href="/profile"
                  className={`nav-profile-link ${pathname === "/profile" ? "on" : ""}`}
                >
                  {user.displayName?.split(" ")[0] || user.email?.split("@")[0]}
                </Link>
              ) : (
                <button
                  type="button"
                  className="nav-profile-link"
                  onClick={() => openAuthModal("Sign in to sync your progress across devices.")}
                >
                  Sign In
                </button>
              )}
            </div>

            {!isPro ? (
              <button
                type="button"
                className="btn btn-primary sm pro-badge-btn"
                onClick={() => {
                  haptics.light();
                  openProModal("All Sculpt Ladders & Programs");
                }}
              >
                <span className="pro-badge-full">{!trialClaimed ? "7-Day Trial" : "Goddess PRO"}</span>
                <span className="pro-badge-short">{!trialClaimed ? "Trial" : "PRO"}</span>
              </button>
            ) : (
              <Link
                href="/profile"
                className="btn gh sm pro-badge-btn"
                style={{ borderColor: "rgba(244, 108, 162, 0.4)", color: "var(--acc)" }}
              >
                PRO Active
              </Link>
            )}

            <button
              type="button"
              className={`mobile-burger-btn ${mobileMenuOpen ? "open" : ""}`}
              onClick={toggleMenu}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-backdrop" onClick={closeMenu}>
          <div
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px", borderBottom: "1px solid var(--ln)" }}>
              <ForgeHerLogo size="small" />
              <button type="button" className="xbtn" onClick={closeMenu} aria-label="Close navigation menu">
                ✕
              </button>
            </div>

            {user ? (
              <div className="card" style={{ padding: "14px", background: "var(--p2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <div style={{ minWidth: 0 }}>
                    <b style={{ display: "block", fontSize: "14px", color: "var(--tx)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {user.displayName || user.email?.split("@")[0]}
                    </b>
                    <span className="mut sm" style={{ fontSize: "12px" }}>
                      {isPro ? "Goddess PRO Active" : "Free Account"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn gh sm"
                    onClick={() => {
                      logout();
                      closeMenu();
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="trial-box">
                <b style={{ display: "block", fontSize: "14px", color: "var(--tx)", marginBottom: "4px" }}>
                  Guest Mode Active
                </b>
                <p className="mut sm" style={{ fontSize: "12px", marginBottom: "12px" }}>
                  Your sessions, PRs, and routines save locally. Sign in for cloud sync and a 7-day free trial.
                </p>
                <button
                  type="button"
                  className="btn btn-primary sm"
                  style={{ width: "100%" }}
                  onClick={() => {
                    closeMenu();
                    openAuthModal("Sign in or register for cloud sync and your 7-day free trial.", "signup");
                  }}
                >
                  Sign In / Free Trial
                </button>
              </div>
            )}

            <nav aria-label="Drawer Links" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {drawerLinks.map((l) => {
                const isActive = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`drawer-link ${isActive ? "on" : ""}`}
                    onClick={() => {
                      haptics.light();
                      closeMenu();
                    }}
                  >
                    <div>
                      <b style={{ display: "block", fontSize: "14px", color: isActive ? "var(--acc)" : "var(--tx)" }}>
                        {l.label}
                      </b>
                      <span className="mut" style={{ fontSize: "11.5px" }}>
                        {l.desc}
                      </span>
                    </div>
                    <span style={{ color: isActive ? "var(--acc)" : "var(--mut)", fontSize: "14px" }}>→</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Compact Fixed Bottom Tab Bar on Mobile */}
      <nav className="mobile-bottom-bar" aria-label="Mobile Bottom Navigation">
        {bottomTabs.map((t) => {
          const isActive = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`bottom-tab ${isActive ? "active" : ""}`}
              onClick={() => haptics.light()}
              aria-current={isActive ? "page" : undefined}
            >
              <TabIcon name={t.icon} />
              <span className="tab-label">{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
