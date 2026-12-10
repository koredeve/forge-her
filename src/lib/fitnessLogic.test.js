import test from "node:test";
import assert from "node:assert/strict";
import { EXDB, SKILLS, WORKOUTS, PROGRAMS, TESTS } from "../data/db.js";
import { MUSCLE_MAP, MUSCLE_GROUPS, getExerciseMuscles } from "./muscleMap.js";
import { calculateDailyFuel, kgToLb, lbToKg } from "./fuelCalculator.js";
import {
  parseHoldSeconds,
  buildWorkoutSteps,
  filterExercises,
  calculateStreak,
  calculateMasteryPct,
  computeNextSkillLevels,
  buildWeeklyActivity,
  createTimerState,
  tickTimerState
} from "./fitnessLogic.js";

test("catalog counts match live db.js collections", () => {
  assert.equal(EXDB.length, 31);
  assert.equal(SKILLS.length, 5);
  assert.equal(WORKOUTS.length, 8);
  assert.equal(PROGRAMS.length, 4);
  assert.equal(TESTS.length, 5);
});

test("every exercise in EXDB has an accurate explicit muscle activation map", () => {
  for (const ex of EXDB) {
    assert.ok(MUSCLE_MAP[ex.id], `Missing muscle map entry for ${ex.id}`);
    const info = getExerciseMuscles(ex.id);
    assert.equal(info.hasExactMap, true);
    assert.ok(info.primaryIds.length >= 1, `${ex.id} must have at least 1 primary muscle`);
    for (const mId of [...info.primaryIds, ...info.secondaryIds]) {
      assert.ok(MUSCLE_GROUPS[mId], `Unknown muscle group '${mId}' referenced in ${ex.id}`);
    }
  }

  // Spot-check anatomical accuracy (no wrong fallback muscles)
  assert.deepEqual(getExerciseMuscles("vacuum").primaryIds, ["tva"]);
  assert.deepEqual(getExerciseMuscles("hydrant").primaryIds, ["gluteMed"]);
  assert.deepEqual(getExerciseMuscles("calf").primaryIds, ["calves"]);
  assert.deepEqual(getExerciseMuscles("doorwayrow").primaryIds, ["lats", "upperBack"]);
  assert.deepEqual(getExerciseMuscles("chestprayer").primaryIds, ["chest"]);
});

test("parseHoldSeconds and buildWorkoutSteps handle numeric and string timed holds cleanly", () => {
  assert.equal(parseHoldSeconds(20), 20);
  assert.equal(parseHoldSeconds("30"), 30);
  assert.equal(parseHoldSeconds("45s"), 45);
  assert.equal(parseHoldSeconds("25 sec"), 25);
  assert.equal(parseHoldSeconds("1m 30s"), 90);
  assert.equal(parseHoldSeconds("20-30s"), 25);
  assert.equal(parseHoldSeconds("20s / side"), 20);
  assert.equal(parseHoldSeconds(""), null);

  const customWorkout = {
    id: "custom_1",
    n: "Mixed Timed & Reps",
    ex: [
      { x: "vacuum", s: 2, sec: "25s", rest: "30s" },
      { x: "glutebridge", s: 2, r: "15", rest: 45 },
      { x: "vacuum", s: 1, sec: 20, rest: 20 } // duplicate exercise id
    ]
  };

  const steps = buildWorkoutSteps(customWorkout);
  // 2 sets + 2 sets + 1 set = 5 sets -> 5 prep + 5 work + 4 rest = 14 steps
  assert.equal(steps.length, 14);
  for (const st of steps) {
    assert.ok(Number.isFinite(st.duration) && st.duration > 0, `Invalid step duration: ${st.duration}`);
  }
  assert.equal(steps[1].duration, 25);
  assert.equal(steps[1].label, "25s Hold");
  assert.equal(steps[2].type, "rest");
  assert.equal(steps[2].duration, 30);
  // Last step must be work, not rest
  assert.equal(steps[steps.length - 1].type, "work");
  assert.equal(steps[steps.length - 1].duration, 20);
});

test("buildWorkoutSteps works cleanly for all built-in WORKOUTS", () => {
  for (const w of WORKOUTS) {
    const steps = buildWorkoutSteps(w);
    assert.ok(steps.length > 0, `Workout ${w.id} produced no steps`);
    assert.equal(steps[steps.length - 1].type, "work");
    for (const st of steps) {
      assert.ok(Number.isFinite(st.duration) && st.duration > 0);
    }
  }
});

test("Daily Fuel & Macro Calculator handles female defaults, kg/lb conversions, goals, and cycle phase", () => {
  const lb = kgToLb(60);
  assert.ok(Math.abs(lb - 132.3) < 0.2);
  assert.ok(Math.abs(lbToKg(lb) - 60) < 0.2);

  const recomp = calculateDailyFuel({
    weightKg: 60,
    heightCm: 165,
    age: 28,
    goal: "recomp",
    frequency: "moderate",
    phase: "follicular"
  });
  const cut = calculateDailyFuel({
    weightKg: 60,
    heightCm: 165,
    age: 28,
    goal: "cut",
    frequency: "moderate",
    phase: "follicular"
  });
  const sculpt = calculateDailyFuel({
    weightKg: 60,
    heightCm: 165,
    age: 28,
    goal: "sculpt",
    frequency: "moderate",
    phase: "follicular"
  });
  const luteal = calculateDailyFuel({
    weightKg: 60,
    heightCm: 165,
    age: 28,
    goal: "recomp",
    frequency: "moderate",
    phase: "luteal"
  });

  assert.ok(cut.calories < recomp.calories);
  assert.ok(recomp.calories < sculpt.calories);
  assert.equal(luteal.calories, recomp.calories + 120);
  assert.equal(recomp.proteinPct + recomp.carbsPct + recomp.fatPct, 100);
  assert.ok(recomp.proteinG >= 95 && recomp.proteinG <= 130);
  assert.ok(luteal.waterLiters > recomp.waterLiters);
});

test("Movement Library search matches name, category, equipment, and anatomical muscle groups", () => {
  assert.equal(filterExercises(EXDB, { category: "all", query: "" }).length, 31);
  assert.equal(filterExercises(EXDB, { category: "booty", query: "" }).length, 9);

  const gluteMedResults = filterExercises(EXDB, { query: "gluteus medius" });
  assert.ok(gluteMedResults.some((e) => e.id === "hydrant"));
  assert.ok(gluteMedResults.some((e) => e.id === "clamshell"));

  const multiToken = filterExercises(EXDB, { query: "  chair   tricep " });
  assert.equal(multiToken.length, 1);
  assert.equal(multiToken[0].id, "tricepdip");

  const none = filterExercises(EXDB, { query: "nonexistentmovementxyz" });
  assert.equal(none.length, 0);
});

test("streaks, skill mastery, and weekly activity calculate accurately", () => {
  const ref = new Date("2026-12-10T12:00:00Z");
  const logs = [
    { d: "2026-12-10", min: 20 },
    { d: "2026-12-10", min: 15 }, // duplicate same day
    { d: "2026-12-09", min: 18 },
    { d: "2026-12-08", min: 25 },
    { d: "2026-12-06", min: 30 } // gap on Dec 7
  ];

  assert.equal(calculateStreak(logs, ref), 3);
  assert.equal(calculateStreak([], ref), 0);

  const week = buildWeeklyActivity(logs, ref);
  assert.equal(week.length, 7);
  assert.equal(week[6].date, "2026-12-10");
  assert.equal(week[6].sessions, 2);
  assert.equal(week[6].mins, 35);

  // Skill mastery progression
  const lv1 = computeNextSkillLevels([], 1, 6);
  assert.deepEqual(lv1, [true, true, false, false, false, false]);
  const toggledBack = computeNextSkillLevels(lv1, 1, 6);
  assert.deepEqual(toggledBack, [true, false, false, false, false, false]);

  // 3 of 30 total levels (5 ladders x 6 levels) = 10%
  const pct = calculateMasteryPct({ pushup: [true, true, true, false, false, false] });
  assert.equal(pct, 10);
});

test("interval timer state machine handles WORK -> REST -> WORK -> DONE, pause, and 0s rest", () => {
  let st = createTimerState(5, 3, 2);
  st = { ...st, phase: "WORK", timeLeft: 2 };

  // Paused does not advance
  const pausedRes = tickTimerState({ ...st, isPaused: true });
  assert.equal(pausedRes.event, "noop");
  assert.equal(pausedRes.nextState.timeLeft, 2);

  // Tick 2 -> 1 (countdown)
  let res = tickTimerState(st);
  assert.equal(res.event, "countdown");
  assert.equal(res.nextState.timeLeft, 1);

  // Tick 1 -> REST (3s)
  res = tickTimerState(res.nextState);
  assert.equal(res.event, "toRest");
  assert.equal(res.nextState.phase, "REST");
  assert.equal(res.nextState.timeLeft, 3);

  // Advance through REST
  res = tickTimerState(res.nextState); // 2
  res = tickTimerState(res.nextState); // 1
  res = tickTimerState(res.nextState); // toWork round 2
  assert.equal(res.event, "toWork");
  assert.equal(res.nextState.phase, "WORK");
  assert.equal(res.nextState.round, 2);

  // Zero-rest skips REST phase
  let zeroRest = { ...createTimerState(5, 0, 2), phase: "WORK", timeLeft: 1 };
  const zrRes = tickTimerState(zeroRest);
  assert.equal(zrRes.event, "toWork");
  assert.equal(zrRes.nextState.phase, "WORK");
  assert.equal(zrRes.nextState.round, 2);

  // Final round completion
  const doneRes = tickTimerState({ ...zrRes.nextState, timeLeft: 1 });
  assert.equal(doneRes.event, "done");
  assert.equal(doneRes.nextState.phase, "DONE");
});
