/* موتور آماری جیم — حجم، رکورد، استریک، سری هفتگی، نقشه عضلات و هیتمپ */

import type { Exercise, Session, SessionExercise } from "./types";

/* ===== ۱RM تخمینی (فرمول اپلی) ===== */

/** «e1RM» — یک‌کمینه تخمینی: وزن × (۱ + تکرار/۳۰) */
export function e1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + Math.min(reps, 15) / 30);
}

/* ===== کار با ست‌ها ===== */

export function doneSets(se: SessionExercise): SessionExercise["sets"] {
  return se.sets.filter((st) => st.done);
}

export function setVolume(weightKg: number, reps: number): number {
  return weightKg > 0 ? weightKg * reps : 0;
}

/** حجم یک جلسه (کیلوگرم) */
export function sessionVolume(s: Session): number {
  let v = 0;
  for (const se of s.exercises) for (const st of doneSets(se)) v += setVolume(st.weight, st.reps);
  return v;
}

/** تعداد ست‌های انجام‌شده‌ی جلسه */
export function sessionSetCount(s: Session): number {
  let n = 0;
  for (const se of s.exercises) n += doneSets(se).length;
  return n;
}

/** کل تکرارهای جلسه */
export function sessionRepCount(s: Session): number {
  let n = 0;
  for (const se of s.exercises) for (const st of doneSets(se)) n += st.reps;
  return n;
}

/** مرتب‌شده بر اساس زمان شروع، از قدیم به جدید */
export function sortedSessions(sessions: Session[]): Session[] {
  return [...sessions].sort((a, b) => a.start - b.start);
}

/* ===== مجموع‌های کلی ===== */

export interface Totals {
  sessions: number;
  volume: number; /* kg */
  sets: number;
  reps: number;
  minutes: number;
}

export function totals(sessions: Session[]): Totals {
  const t: Totals = { sessions: sessions.length, volume: 0, sets: 0, reps: 0, minutes: 0 };
  for (const s of sessions) {
    t.volume += sessionVolume(s);
    t.sets += sessionSetCount(s);
    t.reps += sessionRepCount(s);
    if (s.end) t.minutes += Math.max(0, Math.round((s.end - s.start) / 60000));
  }
  return t;
}

/* ===== هفته‌ها ===== */

/** تعداد جلسات در هفته‌ای که iso در آن است */
export function sessionsInWeek(sessions: Session[], weekStartIso: string, weekLen = 7): Session[] {
  return sessions.filter((s) => {
    const d = new Date(s.date + "T12:00:00").getTime();
    const w0 = new Date(weekStartIso + "T12:00:00").getTime();
    return d >= w0 && d < w0 + weekLen * 86400000;
  });
}

/** استریک هفته‌های پیاپی با تمرین — هفته‌ی جاری اگر خالی باشد حساب نمی‌شود */
export function weekStreak(
  sessions: Session[],
  todayIso: string,
  isoWeekStartFn: (iso: string) => string,
  isoAddDaysFn: (iso: string, n: number) => string
): number {
  let week = isoWeekStartFn(todayIso);
  const anyThisWeek = sessionsInWeek(sessions, week).length > 0;
  if (!anyThisWeek) week = isoAddDaysFn(week, -7);
  let streak = 0;
  for (let i = 0; i < 104; i++) {
    if (sessionsInWeek(sessions, week).length > 0) {
      streak++;
      week = isoAddDaysFn(week, -7);
    } else break;
  }
  return streak;
}

/** سری حجم هفتگی برای نمودار — آخرین n هفته از قدیم به جدید */
export interface WeekPoint {
  weekStart: string; /* iso شنبه‌ی هفته */
  volume: number;
  count: number;
}

export function weeklyVolume(
  sessions: Session[],
  weeks: number,
  isoWeekStartFn: (iso: string) => string,
  isoAddDaysFn: (iso: string, n: number) => string
): WeekPoint[] {
  const points: WeekPoint[] = [];
  /* شنبه‌ی هفته‌ی جاری به وقت محلی */
  const localIso = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  };
  const start = isoWeekStartFn(localIso(new Date()));
  for (let i = weeks - 1; i >= 0; i--) {
    const ws = isoAddDaysFn(start, -7 * i);
    const inWeek = sessionsInWeek(sessions, ws);
    points.push({ weekStart: ws, volume: inWeek.reduce((a, s) => a + sessionVolume(s), 0), count: inWeek.length });
  }
  return points;
}

/* ===== هیتمپ فعالیت ===== */

/** حجم هر روز برای n روز اخیر (شامل امروز) */
export function dailyVolume(sessions: Session[], days: number): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    const v = sessionVolume(s);
    map.set(s.date, (map.get(s.date) ?? 0) + v);
  }
  return map;
}

/* ===== رکوردها ===== */

export interface Record_ {
  exerciseId: string;
  bestE1rm: number;
  bestSet: { weight: number; reps: number; date: string } | null;
  date: string; /* تاریخ رکورد */
}

/** بهترین ۱RM تخمینی هر حرکت */
export function records(sessions: Session[]): Map<string, Record_> {
  const map = new Map<string, Record_>();
  for (const s of sortedSessions(sessions)) {
    for (const se of s.exercises) {
      let cur = map.get(se.exerciseId);
      for (const st of doneSets(se)) {
        const est = e1RM(st.weight, st.reps);
        if (est <= 0) continue;
        if (!cur || est > cur.bestE1rm) {
          cur = {
            exerciseId: se.exerciseId,
            bestE1rm: est,
            bestSet: { weight: st.weight, reps: st.reps, date: s.date },
            date: s.date,
          };
          map.set(se.exerciseId, cur);
        }
      }
    }
  }
  return map;
}

/** روند بهترین ۱RM یک حرکت در طول جلسات (برای نمودار خطی) */
export interface E1rmPoint {
  ts: number;
  date: string;
  value: number;
}

export function e1rmSeries(sessions: Session[], exerciseId: string): E1rmPoint[] {
  const pts: E1rmPoint[] = [];
  let best = 0;
  for (const s of sortedSessions(sessions)) {
    let changed = false;
    for (const se of s.exercises) {
      if (se.exerciseId !== exerciseId) continue;
      for (const st of doneSets(se)) {
        const est = e1RM(st.weight, st.reps);
        if (est > best) {
          best = est;
          changed = true;
        }
      }
    }
    if (changed) pts.push({ ts: s.start, date: s.date, value: best });
  }
  return pts;
}

/** آخرین وزن×تکرار ثبت‌شده برای یک حرکت (پیش‌پرکردن جلسه) */
export function lastSetOf(sessions: Session[], exerciseId: string): { weight: number; reps: number } | null {
  for (const s of [...sessions].sort((a, b) => b.start - a.start)) {
    const se = s.exercises.find((e) => e.exerciseId === exerciseId);
    if (se) {
      const last = [...se.sets].reverse().find((st) => st.done) ?? se.sets[se.sets.length - 1];
      if (last) return { weight: last.weight, reps: last.reps };
    }
  }
  return null;
}

/* ===== نقشه عضلات ===== */

/** حجم تجمعی به تفکیک عضله‌ی اصلی — مرتب‌شده نزولی */
export function muscleVolume(sessions: Session[], exMap: Map<string, Exercise>): { muscle: string; volume: number }[] {
  const map = new Map<string, number>();
  for (const s of sessions) {
    for (const se of s.exercises) {
      const ex = exMap.get(se.exerciseId);
      if (!ex) continue;
      const v = doneSets(se).reduce((a, st) => a + setVolume(st.weight, st.reps), 0);
      map.set(ex.primary, (map.get(ex.primary) ?? 0) + v);
    }
  }
  return [...map.entries()]
    .map(([muscle, volume]) => ({ muscle, volume }))
    .sort((a, b) => b.volume - a.volume);
}

/** عضلات درگیر امروز/یک جلسه — برای پیشنهاد تمرین */
export function sessionMuscles(s: Session, exMap: Map<string, Exercise>): Set<string> {
  const out = new Set<string>();
  for (const se of s.exercises) {
    const ex = exMap.get(se.exerciseId);
    if (ex) out.add(ex.primary);
  }
  return out;
}
