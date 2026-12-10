/**
 * Pure Daily Fuel & Macro Calculator tailored for female body recomposition,
 * sculpting, and cycle-synced energy needs.
 */

export const FUEL_GOALS = {
  cut: {
    id: "cut",
    label: "Snatched Cut",
    subtitle: "Gentle -15% deficit to lean out while preserving glute tone",
    calorieFactor: 0.85,
    proteinPerKg: 2.0,
    fatRatio: 0.27
  },
  recomp: {
    id: "recomp",
    label: "Body Recomp",
    subtitle: "Maintenance calories for simultaneous waist tightening & glute shape",
    calorieFactor: 1.0,
    proteinPerKg: 1.85,
    fatRatio: 0.28
  },
  sculpt: {
    id: "sculpt",
    label: "Glute & Tone Surplus",
    subtitle: "Clean +10% surplus to maximize glute medius & upper-body growth",
    calorieFactor: 1.1,
    proteinPerKg: 1.8,
    fatRatio: 0.26
  }
};

export const TRAINING_FREQUENCIES = {
  light: {
    id: "light",
    label: "1–2 days / wk",
    multiplier: 1.32
  },
  moderate: {
    id: "moderate",
    label: "3–4 days / wk",
    multiplier: 1.48
  },
  active: {
    id: "active",
    label: "5–6 days / wk",
    multiplier: 1.62
  }
};

export const DEFAULT_FUEL_INPUT = {
  unit: "kg", // "kg" | "lb"
  weightKg: 60,
  heightCm: 165,
  age: 28,
  goal: "recomp",
  frequency: "moderate",
  phase: "follicular" // "follicular" | "luteal"
};

const LB_PER_KG = 2.2046226218;

export function kgToLb(kg) {
  const num = Number(kg);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num * LB_PER_KG * 10) / 10;
}

export function lbToKg(lb) {
  const num = Number(lb);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round((num / LB_PER_KG) * 10) / 10;
}

export function clamp(val, min, max) {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Calculates daily energy, macro targets, fiber, and hydration using
 * female Mifflin-St Jeor BMR with cycle-phase metabolic adjustment.
 */
export function calculateDailyFuel(input = {}) {
  const merged = { ...DEFAULT_FUEL_INPUT, ...input };

  const weightKg = clamp(Number(merged.weightKg) || 60, 35, 180);
  const heightCm = clamp(Number(merged.heightCm) || 165, 130, 210);
  const age = clamp(Number(merged.age) || 28, 16, 80);
  const goalCfg = FUEL_GOALS[merged.goal] || FUEL_GOALS.recomp;
  const freqCfg = TRAINING_FREQUENCIES[merged.frequency] || TRAINING_FREQUENCIES.moderate;
  const isLuteal = merged.phase === "luteal";

  // Female Mifflin-St Jeor BMR
  const bmr = Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  const tdee = Math.round(bmr * freqCfg.multiplier);

  // Luteal phase increases resting metabolic expenditure by ~100–150 kcal
  const lutealBonus = isLuteal ? 120 : 0;

  // Floor at safe minimum of 1250 kcal
  const targetCalories = Math.max(1250, Math.round(tdee * goalCfg.calorieFactor) + lutealBonus);

  // Protein: female athletic lean-tone range (1.8–2.0 g/kg, capped safely within 40% of calories)
  const rawProteinG = Math.round(weightKg * goalCfg.proteinPerKg);
  const maxProteinG = Math.floor((targetCalories * 0.4) / 4);
  const proteinG = Math.min(rawProteinG, maxProteinG);
  const proteinKcal = proteinG * 4;

  // Healthy fats: hormone-supportive floor (at least 0.75 g/kg or goal fatRatio)
  const fatFromRatio = Math.round((targetCalories * goalCfg.fatRatio) / 9);
  const minHormoneFat = Math.round(weightKg * 0.75);
  const fatG = Math.max(fatFromRatio, minHormoneFat);
  const fatKcal = fatG * 9;

  // Complex carbs fill remaining energy cleanly
  const remainingKcal = Math.max(200, targetCalories - proteinKcal - fatKcal);
  const carbsG = Math.round(remainingKcal / 4);
  const carbsKcal = carbsG * 4;

  // Normalized macro total so percentages sum cleanly to 100
  const macroCalories = proteinKcal + carbsKcal + fatKcal;
  const proteinPct = Math.round((proteinKcal / macroCalories) * 100);
  const fatPct = Math.round((fatKcal / macroCalories) * 100);
  const carbsPct = Math.max(0, 100 - proteinPct - fatPct);

  // Hydration: 38 ml/kg baseline + 0.25L extra in luteal phase to counter water retention
  const waterLiters = Number((weightKg * 0.038 + (isLuteal ? 0.25 : 0)).toFixed(1));
  const waterOz = Math.round(waterLiters * 33.814);

  // Fiber: ~14g per 1000 kcal
  const fiberG = Math.max(22, Math.round((targetCalories / 1000) * 14));

  return {
    bmr,
    tdee,
    lutealBonus,
    calories: targetCalories,
    proteinG,
    carbsG,
    fatG,
    fiberG,
    proteinPct,
    carbsPct,
    fatPct,
    waterLiters,
    waterOz,
    proteinRange: {
      min: Math.round(weightKg * 1.6),
      max: Math.round(weightKg * 2.0)
    },
    goalLabel: goalCfg.label,
    frequencyLabel: freqCfg.label
  };
}
