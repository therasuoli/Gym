/* داده نمونه — دو ماه تمرین واقع‌نما با پیشرفت تدریجی، وزن بدن و تغذیه */
import type { BodyLog, FoodLogEntry, MealKey, NutritionDay, Profile, Routine, Session, SetLog } from "./types";
import { EX_MAP } from "./data/exercises";
import { TEMPLATE_ROUTINES } from "./data/routines";
import { isoAddDays, isoToday } from "./jalali";
import { uid } from "./utils";

/** مولد اعداد شبه‌تصادفی با دانه ثابت — داده نمونه همیشه یکسان می‌ماند */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Plan {
  name: string;
  ids: string[];
}

/* چرخش پوش/پول/پا */
const PPL: Plan[] = [
  { name: "پوش", ids: ["bench-press", "db-incline-press", "ohp-db", "db-lateral", "triceps-pushdown"] },
  { name: "پول", ids: ["pullup", "barbell-row", "lat-pulldown", "face-pull", "bb-curl"] },
  { name: "پا", ids: ["back-squat", "romanian-deadlift", "leg-press", "leg-curl-lying", "standing-calf"] },
];

/* وزن شروع هر حرکت (kg) */
const START_WEIGHT: Record<string, number> = {
  "bench-press": 60, "db-incline-press": 20, "ohp-db": 16, "db-lateral": 8,
  "triceps-pushdown": 30, "pullup": 0, "barbell-row": 55, "lat-pulldown": 55,
  "face-pull": 20, "bb-curl": 25, "back-squat": 80, "romanian-deadlift": 70,
  "leg-press": 120, "leg-curl-lying": 40, "standing-calf": 70,
};

const BW_EXERCISES = new Set(["pullup", "chinup", "pushup", "plank", "leg-raise", "crunch", "glute-bridge"]);

export interface DemoBundle {
  profile: Profile;
  routines: Routine[];
  sessions: Session[];
  bodyLogs: BodyLog[];
  nutrition: Record<string, NutritionDay>;
}

export function demoData(): DemoBundle {
  const rand = mulberry32(20261217);
  const today = isoToday();
  const sessions: Session[] = [];
  const bodyLogs: BodyLog[] = [];
  const nutrition: Record<string, NutritionDay> = {};

  const routines: Routine[] = TEMPLATE_ROUTINES.filter((t) => t.id === "tpl-ppl" || t.id === "tpl-full").map((t) => ({
    ...t,
    id: t.id,
    template: false,
  }));

  /* ۵۶ روز تمرین؛ روزهای ۲ و ۶ هفته استراحت */
  for (let d = 55; d >= 0; d--) {
    const iso = isoAddDays(today, -d);
    const weekday = new Date(iso + "T12:00:00").getDay(); /* ۰ یکشنبه … ۶ شنبه */
    if (weekday === 2 || weekday === 5) continue; /* دوشنبه و جمعه استراحت */
    if (rand() < 0.08) continue; /* غیبت واقع‌نما */

    const plan = PPL[(sessions.length) % 3];
    const week = Math.floor((55 - d) / 7);
    const startTs = new Date(iso + "T18:30:00").getTime();
    const exList = plan.ids
      .filter((id) => EX_MAP.has(id))
      .map((id) => {
        const sets: SetLog[] = [];
        const base = START_WEIGHT[id] ?? 20;
        const prog = week * (BW_EXERCISES.has(id) ? 0 : (base > 80 ? 2.5 : 1.25));
        const nSets = 3 + (rand() < 0.4 ? 1 : 0);
        /* ست گرم‌کردنی برای حرکات اصلی */
        if (base >= 55) {
          sets.push({ id: uid(), weight: Math.round(base * 0.5 * 2) / 2, reps: 8, type: "warmup", done: true });
        }
        for (let i = 0; i < nSets; i++) {
          const jitter = (rand() - 0.5) * 2;
          const w = BW_EXERCISES.has(id) ? 0 : Math.round((base + prog + jitter) * 2) / 2;
          const r = Math.max(4, Math.round(8 + jitter * 2));
          sets.push({
            id: uid(), weight: w, reps: r,
            rpe: Math.round((7 + rand() * 2) * 2) / 2,
            type: "normal", done: true,
          });
        }
        return { exerciseId: id, sets };
      });

    sessions.push({
      id: uid(), date: iso, start: startTs,
      end: startTs + (55 + rand() * 30) * 60000,
      name: `جلسه ${plan.name}`, exercises: exList,
      feeling: rand() < 0.2 ? 1 : rand() < 0.75 ? 2 : 3,
    });
  }

  /* روند وزن بدن — هفته‌ای یک ثبت */
  for (let w = 8; w >= 0; w--) {
    const iso = isoAddDays(today, -w * 7);
    bodyLogs.push({
      date: iso,
      weight: Math.round((78.5 - (8 - w) * 0.35 + (rand() - 0.5) * 0.6) * 10) / 10,
    });
  }

  /* تغذیه امروز و دیروز */
  const todayMeals: { meal: MealKey; entries: { foodId: string; grams: number }[] }[] = [
    { meal: "breakfast", entries: [{ foodId: "egg", grams: 2 }, { foodId: "sangak", grams: 80 }, { foodId: "cheese-white", grams: 30 }] },
    { meal: "lunch", entries: [{ foodId: "chicken-grilled", grams: 180 }, { foodId: "rice-white", grams: 220 }, { foodId: "salad-shirazi", grams: 120 }] },
    { meal: "snack", entries: [{ foodId: "banana", grams: 1 }, { foodId: "yogurt-strained", grams: 120 }] },
    { meal: "dinner", entries: [{ foodId: "fish-trout", grams: 150 }, { foodId: "broccoli", grams: 150 }] },
  ];
  for (const iso of [today, isoAddDays(today, -1)]) {
    const foods: FoodLogEntry[] = [];
    for (const m of todayMeals) {
      for (const e of m.entries) {
        foods.push({ id: uid(), foodId: e.foodId, grams: e.grams, meal: m.meal });
      }
    }
    nutrition[iso] = { foods, water: 6 };
  }

  return {
    profile: { name: "کاربر نمونه", height: 178, gender: "male", birthYear: 1372 },
    routines,
    sessions,
    bodyLogs,
    nutrition,
  };
}
