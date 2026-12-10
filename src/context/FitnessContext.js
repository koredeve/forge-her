"use client";
import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { SKILLS, WORKOUTS } from "@/data/db";
import {
  calculateStreak,
  calculateMasteryPct,
  computeNextSkillLevels
} from "@/lib/fitnessLogic";

const USERS_COLLECTION = "her_users";
const GUEST_KEYS = {
  logs: "forgeher.log_guest",
  prs: "forgeher.pr_guest",
  skills: "forgeher.skills_guest",
  routines: "forgeher.custom_routines_guest"
};

const FitnessContext = createContext({});

export const useFitness = () => useContext(FitnessContext);

function safeReadJSON(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function FitnessProvider({ children }) {
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [prs, setPrs] = useState({});
  const [skills, setSkills] = useState({});
  const [customRoutines, setCustomRoutines] = useState([]);
  const [sound, setSound] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [toastMsg, setToastMsg] = useState("");

  const toastTimerRef = useRef(null);
  const logsRef = useRef(logs);
  const prsRef = useRef(prs);
  const skillsRef = useRef(skills);
  const routinesRef = useRef(customRoutines);

  useEffect(() => {
    logsRef.current = logs;
  }, [logs]);

  useEffect(() => {
    prsRef.current = prs;
  }, [prs]);

  useEffect(() => {
    skillsRef.current = skills;
  }, [skills]);

  useEffect(() => {
    routinesRef.current = customRoutines;
  }, [customRoutines]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const playBeep = useCallback(
    (freq = 880, dur = 0.22) => {
      if (!sound) return;
      try {
        if (typeof window !== "undefined") {
          window.AC = window.AC || new (window.AudioContext || window.webkitAudioContext)();
          if (window.AC.state === "suspended") {
            window.AC.resume().catch(() => {});
          }
          const o = window.AC.createOscillator();
          const g = window.AC.createGain();
          o.frequency.value = freq;
          o.type = "sine";
          g.gain.value = 0.14;
          o.connect(g);
          g.connect(window.AC.destination);
          const t = window.AC.currentTime;
          o.start(t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.stop(t + dur);
        }
      } catch {
        // Audio autoplay restriction suppression
      }
    },
    [sound]
  );

  // 1. Load sound preference post-hydration
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setSound(safeReadJSON("forgeher.sound", true));
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Load either guest localStorage state or authenticated Firestore + user-scoped localStorage
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      if (!user) {
        const gLogs = safeReadJSON(GUEST_KEYS.logs, []);
        const gPrs = safeReadJSON(GUEST_KEYS.prs, {});
        const gSkills = safeReadJSON(GUEST_KEYS.skills, {});
        const gRoutines = safeReadJSON(GUEST_KEYS.routines, []);
        if (cancelled) return;
        logsRef.current = gLogs;
        prsRef.current = gPrs;
        skillsRef.current = gSkills;
        routinesRef.current = gRoutines;
        setLogs(gLogs);
        setPrs(gPrs);
        setSkills(gSkills);
        setCustomRoutines(gRoutines);
        return;
      }

      const uid = user.uid;
      const localLogs = safeReadJSON(`forgeher.log_${uid}`, []);
      const localPrs = safeReadJSON(`forgeher.pr_${uid}`, {});
      const localSkills = safeReadJSON(`forgeher.skills_${uid}`, {});
      const localRoutines = safeReadJSON(`forgeher.custom_routines_${uid}`, []);

      if (cancelled) return;
      logsRef.current = localLogs;
      prsRef.current = localPrs;
      skillsRef.current = localSkills;
      routinesRef.current = localRoutines;
      setLogs(localLogs);
      setPrs(localPrs);
      setSkills(localSkills);
      setCustomRoutines(localRoutines);

      try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        const snap = await getDoc(userRef).catch(() => null);
        if (cancelled) return;

        if (snap && snap.exists()) {
          const data = snap.data();
          const remoteLogs = data.logs || [];
          const remotePrs = data.prs || {};
          const remoteSkills = data.skills || {};
          const remoteRoutines = data.customRoutines || [];

          logsRef.current = remoteLogs;
          prsRef.current = remotePrs;
          skillsRef.current = remoteSkills;
          setLogs(remoteLogs);
          setPrs(remotePrs);
          setSkills(remoteSkills);
          if (remoteRoutines.length > 0) {
            routinesRef.current = remoteRoutines;
            setCustomRoutines(remoteRoutines);
          }

          try {
            localStorage.setItem(`forgeher.log_${uid}`, JSON.stringify(remoteLogs));
            localStorage.setItem(`forgeher.pr_${uid}`, JSON.stringify(remotePrs));
            localStorage.setItem(`forgeher.skills_${uid}`, JSON.stringify(remoteSkills));
            if (remoteRoutines.length > 0) {
              localStorage.setItem(`forgeher.custom_routines_${uid}`, JSON.stringify(remoteRoutines));
            }
          } catch {}
        }
      } catch {
        // Fall back gracefully to local cache
      }
    };

    Promise.resolve().then(() => {
      if (!cancelled) hydrate();
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  // 3. Persist data for both guests (localStorage) and signed-in users (localStorage + Firestore)
  const persistData = useCallback(
    async (newLogs, newPrs, newSkills) => {
      try {
        if (!user) {
          localStorage.setItem(GUEST_KEYS.logs, JSON.stringify(newLogs));
          localStorage.setItem(GUEST_KEYS.prs, JSON.stringify(newPrs));
          localStorage.setItem(GUEST_KEYS.skills, JSON.stringify(newSkills));
          return;
        }

        const uid = user.uid;
        localStorage.setItem(`forgeher.log_${uid}`, JSON.stringify(newLogs));
        localStorage.setItem(`forgeher.pr_${uid}`, JSON.stringify(newPrs));
        localStorage.setItem(`forgeher.skills_${uid}`, JSON.stringify(newSkills));

        const userRef = doc(db, USERS_COLLECTION, uid);
        await setDoc(
          userRef,
          {
            logs: newLogs,
            prs: newPrs,
            skills: newSkills,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch(() => {});
      } catch {
        // Storage unavailable
      }
    },
    [user]
  );

  const clearAllLogs = useCallback(async () => {
    logsRef.current = [];
    prsRef.current = {};
    skillsRef.current = {};
    setLogs([]);
    setPrs({});
    setSkills({});
    try {
      if (user) {
        const uid = user.uid;
        localStorage.removeItem(`forgeher.log_${uid}`);
        localStorage.removeItem(`forgeher.pr_${uid}`);
        localStorage.removeItem(`forgeher.skills_${uid}`);
        const userRef = doc(db, USERS_COLLECTION, uid);
        await setDoc(
          userRef,
          { logs: [], prs: {}, skills: {}, updatedAt: new Date().toISOString() },
          { merge: true }
        ).catch(() => {});
      } else {
        localStorage.removeItem(GUEST_KEYS.logs);
        localStorage.removeItem(GUEST_KEYS.prs);
        localStorage.removeItem(GUEST_KEYS.skills);
      }
    } catch {}
    showToast("Training history reset.");
  }, [user, showToast]);

  const addLog = useCallback(
    async (entry) => {
      const logItem = {
        id: entry.id || `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        d: entry.d || new Date().toISOString().slice(0, 10),
        n: entry.n || "Training Session",
        cat: entry.cat || "tummy",
        min: Math.max(1, Number(entry.min) || 1),
        exercises: entry.exercises || [],
        createdAt: new Date().toISOString()
      };

      const updated = [logItem, ...logsRef.current];
      logsRef.current = updated;
      setLogs(updated);
      await persistData(updated, prsRef.current, skillsRef.current);
      showToast(user ? "Session saved and synced." : "Session saved to this device.");
    },
    [persistData, showToast, user]
  );

  const deleteLog = useCallback(
    async (indexOrId) => {
      const updated = logsRef.current.filter((item, idx) =>
        typeof indexOrId === "number" ? idx !== indexOrId : item.id !== indexOrId
      );
      logsRef.current = updated;
      setLogs(updated);
      await persistData(updated, prsRef.current, skillsRef.current);
      showToast("Session removed.");
    },
    [persistData, showToast]
  );

  const addPR = useCallback(
    async (testId, val) => {
      const numericVal = Number(val);
      if (!Number.isFinite(numericVal) || numericVal <= 0) {
        showToast("Enter a positive number to log a PR.");
        return;
      }
      const today = new Date().toISOString().slice(0, 10);
      const existing = prsRef.current[testId] || [];
      const updatedPRs = {
        ...prsRef.current,
        [testId]: [...existing, { d: today, v: numericVal }].sort((a, b) => (a.d < b.d ? -1 : 1))
      };
      prsRef.current = updatedPRs;
      setPrs(updatedPRs);
      await persistData(logsRef.current, updatedPRs, skillsRef.current);
      showToast("Personal record saved.");
    },
    [persistData, showToast]
  );

  const setProgressiveSkill = useCallback(
    async (skillId, levelIdx) => {
      const sObj = SKILLS.find((item) => item.id === skillId);
      const total = sObj?.lv?.length || 6;
      const current = skillsRef.current[skillId] || [];
      const nextArr = computeNextSkillLevels(current, levelIdx, total);
      const masteredCount = nextArr.filter(Boolean).length;

      const updatedSkills = { ...skillsRef.current, [skillId]: nextArr };
      skillsRef.current = updatedSkills;
      setSkills(updatedSkills);
      await persistData(logsRef.current, prsRef.current, updatedSkills);

      if (current[levelIdx]) {
        showToast(
          masteredCount === 0
            ? `Reset ${sObj?.n || "ladder"} progress.`
            : `${sObj?.n || "Ladder"} set to Level ${masteredCount}.`
        );
      } else {
        showToast(`Level ${levelIdx + 1} marked complete.`);
      }
      return nextArr;
    },
    [persistData, showToast]
  );

  const advanceSkill = useCallback(
    async (skillId) => {
      const sObj = SKILLS.find((item) => item.id === skillId);
      if (!sObj) return 0;
      const total = sObj.lv.length;
      const current = skillsRef.current[skillId] || [];
      const currentMastered = current.filter(Boolean).length;
      if (currentMastered >= total) {
        showToast(`${sObj.n} is 100% mastered.`);
        return currentMastered;
      }
      const nextArr = Array.from({ length: total }, (_, i) => i <= currentMastered);
      const updatedSkills = { ...skillsRef.current, [skillId]: nextArr };
      skillsRef.current = updatedSkills;
      setSkills(updatedSkills);
      await persistData(logsRef.current, prsRef.current, updatedSkills);
      showToast(`${sObj.n} advanced to Level ${currentMastered + 1}.`);
      return currentMastered + 1;
    },
    [persistData, showToast]
  );

  const toggleSkill = useCallback(
    (skillId, levelIdx) => setProgressiveSkill(skillId, levelIdx),
    [setProgressiveSkill]
  );

  const getStreak = useCallback(() => calculateStreak(logs), [logs]);

  const getSkillsPct = useCallback(() => calculateMasteryPct(skills, SKILLS), [skills]);

  const saveCustomRoutine = useCallback(
    async (routine) => {
      const routineItem = {
        id: routine.id || `custom_${Date.now()}`,
        n: routine.n || "My Custom Routine",
        cat: routine.cat || "tummy",
        lv: routine.lv || 2,
        mins: routine.mins || Math.max(10, (routine.ex || []).length * 5),
        tag: routine.tag || `Custom · ${(routine.ex || []).length} Exercises`,
        isCustom: true,
        ex: routine.ex || [],
        createdAt: routine.createdAt || new Date().toISOString()
      };

      const updated = [routineItem, ...routinesRef.current.filter((r) => r.id !== routineItem.id)];
      routinesRef.current = updated;
      setCustomRoutines(updated);

      try {
        if (user) {
          const uid = user.uid;
          localStorage.setItem(`forgeher.custom_routines_${uid}`, JSON.stringify(updated));
          const userRef = doc(db, USERS_COLLECTION, uid);
          await setDoc(userRef, { customRoutines: updated }, { merge: true }).catch(() => {});
        } else {
          localStorage.setItem(GUEST_KEYS.routines, JSON.stringify(updated));
        }
      } catch {}

      showToast(`Saved "${routineItem.n}".`);
      return routineItem;
    },
    [user, showToast]
  );

  const deleteCustomRoutine = useCallback(
    async (routineId) => {
      const updated = routinesRef.current.filter((r) => r.id !== routineId);
      routinesRef.current = updated;
      setCustomRoutines(updated);

      try {
        if (user) {
          const uid = user.uid;
          localStorage.setItem(`forgeher.custom_routines_${uid}`, JSON.stringify(updated));
          const userRef = doc(db, USERS_COLLECTION, uid);
          await setDoc(userRef, { customRoutines: updated }, { merge: true }).catch(() => {});
        } else {
          localStorage.setItem(GUEST_KEYS.routines, JSON.stringify(updated));
        }
      } catch {}

      showToast("Custom routine deleted.");
    },
    [user, showToast]
  );

  const startWorkout = useCallback((workoutOrId) => {
    let w = null;
    if (typeof workoutOrId === "object" && workoutOrId !== null) {
      w = workoutOrId;
    } else {
      w =
        WORKOUTS.find((item) => item.id === workoutOrId) ||
        routinesRef.current.find((item) => item.id === workoutOrId);
    }
    if (!w) return;
    setActiveSession(w);
  }, []);

  return (
    <FitnessContext.Provider
      value={{
        logs,
        prs,
        skills,
        customRoutines,
        saveCustomRoutine,
        deleteCustomRoutine,
        sound,
        setSound: (val) => {
          setSound(val);
          try {
            localStorage.setItem("forgeher.sound", JSON.stringify(val));
          } catch {}
        },
        toastMsg,
        showToast,
        playBeep,
        addLog,
        deleteLog,
        addPR,
        toggleSkill,
        setProgressiveSkill,
        advanceSkill,
        getStreak,
        getSkillsPct,
        activeSession,
        setActiveSession,
        startWorkout,
        clearAllLogs
      }}
    >
      {children}
      {toastMsg && (
        <div className="toast show" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </FitnessContext.Provider>
  );
}
