import { CATS, SKILLS } from "../data/db.js";
import { getExerciseMuscles } from "./muscleMap.js";

/**
 * Parses numeric or string hold durations cleanly (e.g. 20, "20", "30s",
 * "45 sec", "1m 30s", "20-30s", "25s / side") into positive whole seconds.
 * Returns null if no valid timed hold is present.
 */
export function parseHoldSeconds(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return null;
  }

  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue) && rawValue > 0 ? Math.round(rawValue) : null;
  }

  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim().toLowerCase();
    if (!trimmed) return null;

    // Handle "1m 30s" or "2 min 15 sec"
    const minSecMatch = trimmed.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\s*(?:(\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds)?)?/);
    if (minSecMatch) {
      const mins = parseFloat(minSecMatch[1]);
      const secs = minSecMatch[2] ? parseFloat(minSecMatch[2]) : 0;
      const total = Math.round(mins * 60 + secs);
      return total > 0 ? total : null;
    }

    // Handle range like "20-30s" -> use lower/target bound or midpoint
    const rangeMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?)?/);
    if (rangeMatch) {
      const a = parseFloat(rangeMatch[1]);
      const b = parseFloat(rangeMatch[2]);
      const avg = Math.round((a + b) / 2);
      return avg > 0 ? avg : null;
    }

    // Handle plain numeric string or "30s" / "20s / side"
    const numMatch = trimmed.match(/(\d+(?:\.\d+)?)/);
    if (numMatch) {
      const parsed = Math.round(parseFloat(numMatch[1]));
      return parsed > 0 ? parsed : null;
    }
  }

  return null;
}

/**
 * Formats a timed hold or rep count for clear workout player labels.
 */
export function formatWorkLabel(item, parsedSec) {
  if (parsedSec !== null) {
    if (typeof item.sec === "string" && item.sec.toLowerCase().includes("side")) {
      return `${parsedSec}s / side`;
    }
    return `${parsedSec}s Hold`;
  }
  const repStr = item.r !== undefined && item.r !== null && String(item.r).trim() !== ""
    ? String(item.r).trim()
    : "10";
  return repStr.toLowerCase().includes("rep") ? repStr : `${repStr} Reps`;
}

/**
 * Builds the flat sequence of prep -> work -> rest steps for WorkoutPlayer.
 * Handles numeric and string timed holds, duplicate exercises in custom routines,
 * and safe numeric fallbacks so timer never sees NaN.
 */
export function buildWorkoutSteps(workout) {
  if (!workout || !Array.isArray(workout.ex) || workout.ex.length === 0) {
    return [];
  }

  const flat = [];
  const totalExercises = workout.ex.length;

  workout.ex.forEach((item, exIdx) => {
    const sets = Math.max(1, parseInt(item.s, 10) || 3);
    const parsedSec = item.sec !== undefined && item.sec !== null && item.sec !== ""
      ? parseHoldSeconds(item.sec)
      : null;

    // Also detect string holds accidentally placed in `r` like "30s" or "45 sec"
    const repBasedHold = parsedSec === null && typeof item.r === "string" && /\b\d+\s*(?:s|sec|secs|second|seconds|m|min)\b/i.test(item.r)
      ? parseHoldSeconds(item.r)
      : null;

    const effectiveHoldSec = parsedSec ?? repBasedHold;
    const isTimed = effectiveHoldSec !== null;
    const workDuration = isTimed ? effectiveHoldSec : 35;
    const restDuration = Math.max(5, parseHoldSeconds(item.rest) ?? 30);

    for (let s = 1; s <= sets; s++) {
      flat.push({
        type: "prep",
        x: item.x,
        exIdx,
        setNum: s,
        totalSets: sets,
        duration: 5,
        isTimed: true,
        label: "Get Ready"
      });

      flat.push({
        type: "work",
        x: item.x,
        exIdx,
        setNum: s,
        totalSets: sets,
        reps: item.r,
        sec: effectiveHoldSec,
        duration: workDuration,
        isTimed,
        label: formatWorkLabel(item, effectiveHoldSec)
      });

      const isVeryLastSet = s === sets && exIdx === totalExercises - 1;
      if (!isVeryLastSet) {
        flat.push({
          type: "rest",
          x: item.x,
          exIdx,
          setNum: s,
          totalSets: sets,
          duration: restDuration,
          isTimed: true,
          label: "Rest & Recover"
        });
      }
    }
  });

  return flat;
}

/**
 * Filters Movement Library exercises accurately across name, target muscles,
 * anatomical primary/secondary muscle map, description, equipment, category,
 * and progression/regression text. Supports multi-word queries.
 */
export function filterExercises(exercises, { category = "all", query = "" } = {}) {
  const normalizedQuery = String(query || "").trim().toLowerCase();
  const tokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

  return exercises.filter((ex) => {
    if (category && category !== "all" && ex.cat !== category) {
      return false;
    }

    if (tokens.length === 0) return true;

    const muscleInfo = getExerciseMuscles(ex.id);
    const catName = CATS[ex.cat]?.n || "";
    const searchable = [
      ex.id,
      ex.n,
      ex.ms,
      ex.d,
      ex.eq,
      ex.cat,
      catName,
      ex.reg,
      ex.prog,
      ...(muscleInfo.primaryLabels || []),
      ...(muscleInfo.secondaryLabels || [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return tokens.every((tok) => searchable.includes(tok));
  });
}

/**
 * Computes consecutive daily workout streak ending today or yesterday.
 */
export function calculateStreak(logs = [], referenceDate = new Date()) {
  if (!Array.isArray(logs) || logs.length === 0) return 0;

  const dates = new Set(logs.map((entry) => entry?.d).filter(Boolean));
  if (dates.size === 0) return 0;

  const cursor = new Date(referenceDate);
  const formatISO = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayISO = formatISO(cursor);
  const todayUTC = cursor.toISOString().slice(0, 10);

  // Match either local or UTC ISO date string for compatibility with existing logs
  const hasDate = (d) => dates.has(formatISO(d)) || dates.has(d.toISOString().slice(0, 10));

  if (!dates.has(todayISO) && !dates.has(todayUTC)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (hasDate(cursor)) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Calculates overall sculpt mastery percentage across all SKILLS ladders.
 */
export function calculateMasteryPct(skillsState = {}, skillsCatalog = SKILLS) {
  let done = 0;
  let total = 0;
  skillsCatalog.forEach((s) => {
    const levelsCount = s.lv.length;
    total += levelsCount;
    const arr = skillsState[s.id] || [];
    for (let i = 0; i < levelsCount; i++) {
      if (arr[i]) done += 1;
    }
  });
  return total ? Math.round((done / total) * 100) : 0;
}

/**
 * Computes next progressive boolean array when toggling a level index on a skill ladder.
 */
export function computeNextSkillLevels(currentArr = [], levelIdx, totalLevels) {
  const safeTotal = Math.max(1, totalLevels);
  const safeIdx = Math.max(0, Math.min(safeTotal - 1, levelIdx));
  const alreadyMastered = Boolean(currentArr[safeIdx]);

  if (alreadyMastered) {
    return Array.from({ length: safeTotal }, (_, i) => i < safeIdx);
  }
  return Array.from({ length: safeTotal }, (_, i) => i <= safeIdx);
}

/**
 * Builds a 7-day rolling activity summary for the /progress bar chart.
 */
export function buildWeeklyActivity(logs = [], referenceDate = new Date()) {
  const days = [];
  const base = new Date(referenceDate);
  base.setHours(12, 0, 0, 0);

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(base);
    d.setDate(base.getDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    const dayLogs = logs.filter((l) => l?.d === iso);
    const mins = dayLogs.reduce((sum, l) => sum + (Number(l.min) || 0), 0);
    days.push({
      date: iso,
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      sessions: dayLogs.length,
      mins
    });
  }
  return days;
}

/**
 * Pure, StrictMode-safe interval timer state machine for /timer.
 */
export function createTimerState(workSec = 25, restSec = 15, rounds = 6) {
  const w = Math.max(5, Math.round(Number(workSec) || 25));
  const r = Math.max(0, Math.round(Number(restSec) || 0));
  const rnd = Math.max(1, Math.round(Number(rounds) || 1));
  return {
    phase: "IDLE", // IDLE | WORK | REST | DONE
    isPaused: false,
    round: 1,
    rounds: rnd,
    workSec: w,
    restSec: r,
    timeLeft: w,
    totalElapsed: 0
  };
}

/**
 * Advances the interval timer by 1 second and returns { nextState, event }.
 * Side-effect free so React StrictMode double-invocations can never double-fire audio or rounds.
 */
export function tickTimerState(state) {
  if (!state || state.isPaused || (state.phase !== "WORK" && state.phase !== "REST")) {
    return { nextState: state, event: "noop" };
  }

  const nextElapsed = state.totalElapsed + 1;

  if (state.timeLeft > 1) {
    const nextTime = state.timeLeft - 1;
    const event = nextTime <= 3 ? "countdown" : "tick";
    return {
      nextState: { ...state, timeLeft: nextTime, totalElapsed: nextElapsed },
      event
    };
  }

  // Transition at timeLeft === 1 -> 0
  if (state.phase === "WORK") {
    if (state.round >= state.rounds) {
      return {
        nextState: { ...state, phase: "DONE", isPaused: false, timeLeft: 0, totalElapsed: nextElapsed },
        event: "done"
      };
    }
    if (state.restSec <= 0) {
      // Skip rest when restSec is 0
      return {
        nextState: {
          ...state,
          phase: "WORK",
          round: state.round + 1,
          timeLeft: state.workSec,
          totalElapsed: nextElapsed
        },
        event: "toWork"
      };
    }
    return {
      nextState: {
        ...state,
        phase: "REST",
        timeLeft: state.restSec,
        totalElapsed: nextElapsed
      },
      event: "toRest"
    };
  }

  // REST -> next round WORK
  return {
    nextState: {
      ...state,
      phase: "WORK",
      round: state.round + 1,
      timeLeft: state.workSec,
      totalElapsed: nextElapsed
    },
    event: "toWork"
  };
}
