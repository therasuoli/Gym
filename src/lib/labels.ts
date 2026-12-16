/* برچسب‌های فارسی همه‌ی enum ها — یک منبع واحد برای کل اپ */
import type { Equipment, MealKey, Muscle, SetType } from "./types";

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: "سینه",
  lats: "زیربغل",
  traps: "کول",
  shoulders: "سرشانه",
  biceps: "جلوبازو",
  triceps: "پشت‌بازو",
  forearms: "ساعد",
  abs: "شکم",
  obliques: "پهلو",
  lowerBack: "کمر",
  glutes: "باسن",
  quads: "چهارسر ران",
  hamstrings: "پشت پا",
  calves: "ساق پا",
  adductors: "داخل ران",
  neck: "گردن",
};

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barbell: "هالتر",
  dumbbell: "دمبل",
  machine: "دستگاه",
  cable: "سیم‌کش",
  bodyweight: "وزن بدن",
  kettlebell: "کتل‌بل",
  band: "کش تمرینی",
};

export const EQUIPMENT_ORDER: Equipment[] = [
  "barbell", "dumbbell", "machine", "cable", "bodyweight", "kettlebell", "band",
];

export const LEVEL_LABEL: Record<1 | 2 | 3, string> = {
  1: "مبتدی",
  2: "متوسط",
  3: "پیشرفته",
};

export const SET_TYPE_LABEL: Record<SetType, string> = {
  warmup: "گرم‌کردنی",
  normal: "اصلی",
  drop: "دراپ",
  failure: "تا شکست",
};

export const SET_TYPE_ORDER: SetType[] = ["warmup", "normal", "drop", "failure"];

export const MEAL_LABEL: Record<MealKey, string> = {
  breakfast: "صبحانه",
  lunch: "ناهار",
  snack: "میان‌وعده",
  dinner: "شام",
};

export const MEAL_ORDER: MealKey[] = ["breakfast", "lunch", "snack", "dinner"];

/** نمایش واحد مقدار غذا */
export function perLabel(per: string): string {
  if (per === "100g") return "۱۰۰ گرم";
  if (per === "1pc") return "۱ عدد";
  return per;
}

/** ضریب محاسبه‌ی انرژی برای مقدار ثبت‌شده */
export function perFactor(per: string, grams: number): number {
  return per === "100g" ? grams / 100 : grams;
}
