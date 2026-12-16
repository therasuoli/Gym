/* استور مرکزی جیم — zustand با ذخیره در localStorage */
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Food, GymState, NutritionDay, Profile, Routine, Session, SessionExercise,
  SetLog, Settings, ToastMsg,
} from "./types";
import { BASE_EXERCISES } from "./data/exercises";
import { demoData } from "./demo";
import { e1RM } from "./stats";
import { isoToday } from "./jalali";
import { uid } from "./utils";

export const DEFAULT_SETTINGS: Settings = {
  unit: "kg",
  theme: "dark",
  restSeconds: 90,
  sound: true,
  weeklyGoal: 4,
  kcalGoal: 2600,
  proteinGoal: 140,
  carbsGoal: 320,
  fatGoal: 80,
};

const DEFAULT_PROFILE: Profile = { name: "", height: 175, gender: "male" };

function baseExercises(): GymState["exercises"] {
  return BASE_EXERCISES.map((e) => ({ ...e }));
}

function freshState() {
  return {
    profile: { ...DEFAULT_PROFILE },
    settings: { ...DEFAULT_SETTINGS },
    exercises: baseExercises(),
    customFoods: [] as Food[],
    routines: [] as Routine[],
    sessions: [] as Session[],
    bodyLogs: [] as GymState["bodyLogs"],
    nutrition: {} as Record<string, NutritionDay>,
    activeSession: null as Session | null,
    toast: null as ToastMsg | null,
    rest: null as GymState["rest"],
  };
}

export const useGym = create<GymState>()(
  persist(
    (set, get) => ({
      ...freshState(),

      /* ===== تنظیمات و پروفایل ===== */
      setSettings: (p) => {
        set((s) => ({ settings: { ...s.settings, ...p } }));
        if (p.theme && typeof document !== "undefined") {
          document.documentElement.dataset.theme = p.theme;
        }
      },
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      toastIt: (text, kind) => set({ toast: { id: Date.now(), text, kind: kind ?? "ok" } }),
      clearToast: () => set({ toast: null }),

      /* ===== جلسه ===== */
      startSession: (exerciseIds, name, routineId) => {
        const { sessions, activeSession } = get();
        if (activeSession) return;
        const exercises: SessionExercise[] = exerciseIds
          .filter((id, i) => exerciseIds.indexOf(id) === i)
          .map((id) => {
            /* پیش‌پرکردن از آخرین جلسه */
            let weight = 0;
            let reps = 10;
            for (const s of [...sessions].sort((a, b) => b.start - a.start)) {
              const se = s.exercises.find((e) => e.exerciseId === id);
              if (se) {
                const last = se.sets[se.sets.length - 1];
                if (last) {
                  weight = last.weight;
                  reps = last.reps;
                }
                break;
              }
            }
            return {
              exerciseId: id,
              sets: [1, 2, 3].map(() => ({
                id: uid(), weight, reps, type: "normal" as const, done: false,
              })),
            };
          });
        set({
          activeSession: {
            id: uid(), date: isoToday(), start: Date.now(),
            name: name ?? "جلسه آزاد", routineId, exercises,
          },
        });
      },

      updateSet: (exIdx, setId, patch) => {
        set((s) => {
          if (!s.activeSession) return {};
          const exs = s.activeSession.exercises.map((se, i) =>
            i === exIdx
              ? { ...se, sets: se.sets.map((st) => (st.id === setId ? { ...st, ...patch } : st)) }
              : se
          );
          return { activeSession: { ...s.activeSession, exercises: exs } };
        });
      },

      addSet: (exIdx, p) => {
        set((s) => {
          if (!s.activeSession) return {};
          const se = s.activeSession.exercises[exIdx];
          if (!se) return {};
          const last = se.sets[se.sets.length - 1];
          const st: SetLog = {
            id: uid(),
            weight: last?.weight ?? 0,
            reps: last?.reps ?? 10,
            type: "normal",
            done: false,
            ...p,
          };
          const exs = s.activeSession.exercises.map((x, i) =>
            i === exIdx ? { ...x, sets: [...x.sets, st] } : x
          );
          return { activeSession: { ...s.activeSession, exercises: exs } };
        });
      },

      removeSet: (exIdx, setId) => {
        set((s) => {
          if (!s.activeSession) return {};
          const exs = s.activeSession.exercises.map((x, i) =>
            i === exIdx ? { ...x, sets: x.sets.filter((st) => st.id !== setId) } : x
          );
          return { activeSession: { ...s.activeSession, exercises: exs } };
        });
      },

      addExerciseToSession: (exerciseId) => {
        set((s) => {
          if (!s.activeSession) return {};
          if (s.activeSession.exercises.some((e) => e.exerciseId === exerciseId)) return {};
          const { sessions } = get();
          let weight = 0;
          let reps = 10;
          for (const sess of [...sessions].sort((a, b) => b.start - a.start)) {
            const se = sess.exercises.find((e) => e.exerciseId === exerciseId);
            if (se) {
              const last = se.sets[se.sets.length - 1];
              if (last) {
                weight = last.weight;
                reps = last.reps;
              }
              break;
            }
          }
          const exs = [
            ...s.activeSession.exercises,
            {
              exerciseId,
              sets: [1, 2, 3].map(() => ({
                id: uid(), weight, reps, type: "normal" as const, done: false,
              })),
            },
          ];
          return { activeSession: { ...s.activeSession, exercises: exs } };
        });
      },

      removeExerciseFromSession: (exIdx) => {
        set((s) => {
          if (!s.activeSession) return {};
          const exs = s.activeSession.exercises.filter((_, i) => i !== exIdx);
          return { activeSession: { ...s.activeSession, exercises: exs } };
        });
      },

      cancelSession: () => set({ activeSession: null, rest: null }),

      finishSession: (feeling) => {
        const { activeSession: cur, sessions } = get();
        if (!cur) return;
        const hasSets = cur.exercises.some((e) => e.sets.some((st) => st.done));
        if (!hasSets) {
          set({ activeSession: null, rest: null });
          get().toastIt("هیچ ست‌ای ثبت نشد؛ جلسه حذف شد", "info");
          return;
        }
        const ended: Session = { ...cur, end: Date.now(), feeling };
        /* تشخیص رکورد شخصی */
        const prNames: string[] = [];
        const exMap = new Map(get().exercises.map((e) => [e.id, e.name]));
        for (const se of ended.exercises) {
          const best = Math.max(
            0,
            ...se.sets.filter((st) => st.done && st.weight > 0 && st.reps > 0).map((st) => e1RM(st.weight, st.reps))
          );
          if (best <= 0) continue;
          const hadBefore = sessions.some((x) => x.exercises.some((e) => e.exerciseId === se.exerciseId));
          let prev = 0;
          for (const x of sessions) {
            for (const e of x.exercises) {
              if (e.exerciseId !== se.exerciseId) continue;
              for (const st of e.sets) {
                if (st.done && st.weight > 0 && st.reps > 0) prev = Math.max(prev, e1RM(st.weight, st.reps));
              }
            }
          }
          if (hadBefore && best > prev + 0.05) {
            prNames.push(exMap.get(se.exerciseId) ?? "حرکت");
          }
        }
        set({ sessions: [...sessions, ended], activeSession: null, rest: null });
        if (prNames.length > 0) {
          get().toastIt(`جلسه ثبت شد — رکورد جدید: ${prNames.join("، ")}`, "ok");
        } else {
          get().toastIt("جلسه با موفقیت ثبت شد", "ok");
        }
      },

      deleteSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

      /* ===== تایمر استراحت ===== */
      startRest: (seconds) => {
        const sec = seconds ?? get().settings.restSeconds;
        set({ rest: { endAt: Date.now() + sec * 1000, total: sec } });
      },
      addRest: (seconds) =>
        set((s) => {
          if (!s.rest) return {};
          if (s.rest.pausedRemaining != null) {
            return { rest: { ...s.rest, pausedRemaining: s.rest.pausedRemaining + seconds, total: s.rest.total + seconds } };
          }
          return { rest: { ...s.rest, endAt: s.rest.endAt + seconds * 1000, total: s.rest.total + seconds } };
        }),
      pauseRest: () =>
        set((s) => {
          if (!s.rest || s.rest.pausedRemaining != null) return {};
          return { rest: { ...s.rest, pausedRemaining: Math.max(0, (s.rest.endAt - Date.now()) / 1000) } };
        }),
      resumeRest: () =>
        set((s) => {
          if (!s.rest || s.rest.pausedRemaining == null) return {};
          return { rest: { ...s.rest, endAt: Date.now() + s.rest.pausedRemaining * 1000, pausedRemaining: undefined } };
        }),
      stopRest: () => set({ rest: null }),

      /* ===== برنامه‌ها ===== */
      addRoutine: (r) => {
        const id = uid();
        set((s) => ({ routines: [{ ...r, id, createdAt: new Date().toISOString() }, ...s.routines] }));
        return id;
      },
      updateRoutine: (id, r) =>
        set((s) => ({ routines: s.routines.map((x) => (x.id === id ? { ...x, ...r } : x)) })),
      deleteRoutine: (id) => set((s) => ({ routines: s.routines.filter((x) => x.id !== id) })),

      /* ===== حرکات سفارشی ===== */
      addCustomExercise: (e) =>
        set((s) => ({ exercises: [...s.exercises, { ...e, id: uid(), custom: true }] })),
      deleteCustomExercise: (id) => set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) })),

      /* ===== تغذیه ===== */
      logFood: (date, foodId, grams, meal) =>
        set((s) => {
          const day = s.nutrition[date] ?? { foods: [], water: 0 };
          const updated: Record<string, NutritionDay> = {
            ...s.nutrition,
            [date]: { ...day, foods: [...day.foods, { id: uid(), foodId, grams, meal }] },
          };
          return { nutrition: updated };
        }),
      removeFood: (date, entryId) =>
        set((s) => {
          const day = s.nutrition[date];
          if (!day) return {};
          const updated: Record<string, NutritionDay> = {
            ...s.nutrition,
            [date]: { ...day, foods: day.foods.filter((f) => f.id !== entryId) },
          };
          return { nutrition: updated };
        }),
      setWater: (date, glasses) =>
        set((s) => {
          const day = s.nutrition[date] ?? { foods: [], water: 0 };
          const updated: Record<string, NutritionDay> = {
            ...s.nutrition,
            [date]: { ...day, water: Math.max(0, Math.min(20, glasses)) },
          };
          return { nutrition: updated };
        }),
      addCustomFood: (f) =>
        set((s) => ({ customFoods: [...s.customFoods, { ...f, id: uid(), custom: true }] })),

      /* ===== وزن بدن ===== */
      addBodyLog: (log) =>
        set((s) => {
          const date = log.date ?? isoToday();
          const rest = s.bodyLogs.filter((b) => b.date !== date);
          const bodyLogs = [...rest, { ...log, date }].sort((a, b) => a.date.localeCompare(b.date));
          return { bodyLogs };
        }),

      /* ===== داده ===== */
      importData: (json) => {
        try {
          if (typeof json !== "object" || json === null) return false;
          const d = json as Record<string, unknown>;
          const arr = (v: unknown, fb: unknown[]): unknown[] => (Array.isArray(v) ? v : fb);
          const st = freshState();
          const settings = { ...DEFAULT_SETTINGS, ...((typeof d.settings === "object" && d.settings !== null ? d.settings : {}) as Partial<Settings>) };
          const profile = { ...DEFAULT_PROFILE, ...((typeof d.profile === "object" && d.profile !== null ? d.profile : {}) as Partial<Profile>) };
          const customs = arr(d.exercises, [])
            .filter((e): e is typeof BASE_EXERCISES[number] =>
              typeof e === "object" && e !== null && "custom" in e && (e as { custom?: boolean }).custom === true
            )
            .map((e) => ({ ...e, id: typeof e.id === "string" ? e.id : uid(), custom: true }));
          set({
            profile,
            settings,
            exercises: [...baseExercises(), ...customs],
            customFoods: arr(d.customFoods, st.customFoods).filter((f) => typeof f === "object" && f !== null && "id" in f) as Food[],
            routines: arr(d.routines, st.routines).filter((r) => typeof r === "object" && r !== null && "id" in r && !("template" in r && (r as Routine).template)) as Routine[],
            sessions: arr(d.sessions, st.sessions).filter((x) => typeof x === "object" && x !== null && "start" in x) as Session[],
            bodyLogs: arr(d.bodyLogs, st.bodyLogs).filter((b) => typeof b === "object" && b !== null && "date" in b) as GymState["bodyLogs"],
            nutrition: (typeof d.nutrition === "object" && d.nutrition !== null ? d.nutrition : {}) as Record<string, NutritionDay>,
            activeSession: null,
            rest: null,
          });
          if (typeof document !== "undefined") {
            document.documentElement.dataset.theme = settings.theme;
          }
          return true;
        } catch {
          return false;
        }
      },

      resetAll: (withDemo) => {
        const st = freshState();
        const cur = get();
        if (withDemo) {
          const demo = demoData();
          set({
            ...st,
            profile: demo.profile,
            exercises: [...baseExercises()],
            routines: demo.routines,
            sessions: demo.sessions,
            bodyLogs: demo.bodyLogs,
            nutrition: demo.nutrition,
            activeSession: null,
            rest: null,
          });
          cur.toastIt("داده نمونه بارگذاری شد — دو ماه تمرین واقع‌نما", "info");
        } else {
          set({ ...st, activeSession: null, rest: null });
          cur.toastIt("همه‌ی داده‌ها پاک شد", "bad");
        }
      },
    }),
    {
      name: "gym-store",
      partialize: (s) => ({
        profile: s.profile,
        settings: s.settings,
        exercises: s.exercises,
        customFoods: s.customFoods,
        routines: s.routines,
        sessions: s.sessions,
        bodyLogs: s.bodyLogs,
        nutrition: s.nutrition,
        activeSession: s.activeSession,
      }),
      /* در بازیابی، حرکات پایه همیشه با نسخه‌ی تازه‌ی کد ترکیب می‌شوند */
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GymState>;
        const customs = (p.exercises ?? []).filter((e) => e.custom);
        return {
          ...current,
          ...p,
          exercises: [...baseExercises(), ...customs],
          toast: null,
          rest: null,
        } as GymState;
      },
      onRehydrateStorage: () => () => {},
    }
  )
);
