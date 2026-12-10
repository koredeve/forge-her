/**
 * Accurate anatomical muscle activation maps for all 31 FORGE HER exercises.
 * Every exercise in EXDB has an explicit primary and secondary muscle definition
 * (zero generic fallback assumptions).
 */

export const MUSCLE_GROUPS = {
  tva: { id: "tva", label: "Transverse Abdominis (Deep Core)", view: "front" },
  abs: { id: "abs", label: "Rectus Abdominis (Abs)", view: "front" },
  obliques: { id: "obliques", label: "Obliques (Waistline)", view: "front" },
  hipFlexors: { id: "hipFlexors", label: "Hip Flexors & Pelvic Floor", view: "front" },
  chest: { id: "chest", label: "Pectorals (Upper & Inner Chest)", view: "front" },
  shoulders: { id: "shoulders", label: "Deltoids (Shoulder Caps)", view: "front" },
  biceps: { id: "biceps", label: "Biceps & Forearms", view: "front" },
  quads: { id: "quads", label: "Quadriceps", view: "front" },
  adductors: { id: "adductors", label: "Inner Thighs (Adductors)", view: "front" },
  upperBack: { id: "upperBack", label: "Rhomboids & Lower Traps", view: "back" },
  lats: { id: "lats", label: "Latissimus Dorsi (Mid-Back)", view: "back" },
  triceps: { id: "triceps", label: "Triceps (Back of Arms)", view: "back" },
  erectors: { id: "erectors", label: "Spinal Erectors & Lower Back", view: "back" },
  gluteMax: { id: "gluteMax", label: "Gluteus Maximus", view: "back" },
  gluteMed: { id: "gluteMed", label: "Gluteus Medius & Minimus (Side Hips)", view: "back" },
  hamstrings: { id: "hamstrings", label: "Hamstrings", view: "back" },
  calves: { id: "calves", label: "Calves & Ankle Stabilizers", view: "back" }
};

export const MUSCLE_MAP = {
  // 1. Snatched Waist & Core (9 exercises)
  vacuum: {
    primary: ["tva"],
    secondary: ["obliques", "hipFlexors"]
  },
  deadbug: {
    primary: ["tva", "abs"],
    secondary: ["hipFlexors", "obliques"]
  },
  hipdip: {
    primary: ["obliques", "tva"],
    secondary: ["abs", "shoulders"]
  },
  flutter: {
    primary: ["abs", "hipFlexors"],
    secondary: ["tva", "quads"]
  },
  situp: {
    primary: ["abs"],
    secondary: ["tva", "obliques"]
  },
  birddog: {
    primary: ["tva", "erectors"],
    secondary: ["gluteMed", "gluteMax", "shoulders"]
  },
  russiantwist: {
    primary: ["obliques", "abs"],
    secondary: ["tva", "hipFlexors"]
  },
  plank: {
    primary: ["tva", "abs"],
    secondary: ["obliques", "shoulders", "gluteMax"]
  },
  sidep: {
    primary: ["obliques"],
    secondary: ["tva", "gluteMed", "shoulders"]
  },

  // 2. Hourglass Glutes & Hips (9 exercises)
  glutebridge: {
    primary: ["gluteMax"],
    secondary: ["hamstrings", "tva", "gluteMed"]
  },
  donkey: {
    primary: ["gluteMax"],
    secondary: ["hamstrings", "tva"]
  },
  hydrant: {
    primary: ["gluteMed"],
    secondary: ["gluteMax", "obliques"]
  },
  clamshell: {
    primary: ["gluteMed"],
    secondary: ["gluteMax"]
  },
  curtsy: {
    primary: ["gluteMed", "gluteMax"],
    secondary: ["quads", "adductors"]
  },
  frogpump: {
    primary: ["gluteMax", "gluteMed"],
    secondary: ["adductors"]
  },
  bulg: {
    primary: ["gluteMax", "quads"],
    secondary: ["hamstrings", "gluteMed"]
  },
  squat: {
    primary: ["gluteMax", "adductors"],
    secondary: ["quads", "gluteMed"]
  },
  calf: {
    primary: ["calves"],
    secondary: ["hamstrings"]
  },

  // 3. Upper Body & Push-Ups (6 exercises)
  pushup: {
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "tva", "abs"]
  },
  kneepush: {
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "tva"]
  },
  tricepdip: {
    primary: ["triceps"],
    secondary: ["shoulders", "chest"]
  },
  shouldertap: {
    primary: ["shoulders", "obliques"],
    secondary: ["tva", "triceps", "chest"]
  },
  pikepush: {
    primary: ["shoulders", "triceps"],
    secondary: ["upperBack", "chest"]
  },
  doorwayrow: {
    primary: ["lats", "upperBack"],
    secondary: ["biceps", "shoulders"]
  },

  // 4. Bustline Lift & Décolletage (3 exercises)
  chestprayer: {
    primary: ["chest"],
    secondary: ["shoulders", "triceps"]
  },
  inclinepush: {
    primary: ["chest", "triceps"],
    secondary: ["shoulders", "tva"]
  },
  flye: {
    primary: ["chest"],
    secondary: ["shoulders", "tva"]
  },

  // 5. Posture & Mobility (4 exercises)
  cobra: {
    primary: ["upperBack", "erectors"],
    secondary: ["gluteMax", "shoulders"]
  },
  wallslide: {
    primary: ["upperBack", "shoulders"],
    secondary: ["lats", "tva"]
  },
  superman: {
    primary: ["erectors", "gluteMax"],
    secondary: ["upperBack", "hamstrings"]
  },
  dog: {
    primary: ["hamstrings", "shoulders"],
    secondary: ["calves", "erectors", "upperBack"]
  }
};

export function getExerciseMuscles(exerciseId) {
  const entry = MUSCLE_MAP[exerciseId];
  if (!entry) {
    return {
      exerciseId,
      hasExactMap: false,
      primaryIds: [],
      secondaryIds: [],
      primaryLabels: [],
      secondaryLabels: []
    };
  }

  return {
    exerciseId,
    hasExactMap: true,
    primaryIds: entry.primary,
    secondaryIds: entry.secondary,
    primaryLabels: entry.primary.map((id) => MUSCLE_GROUPS[id]?.label || id),
    secondaryLabels: entry.secondary.map((id) => MUSCLE_GROUPS[id]?.label || id)
  };
}
