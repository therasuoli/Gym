/* تقویم جلالی — بر پایه‌ی پکیج استاندارد jalaali-js و کمک‌تابع‌های تاریخ فارسی */
import { toJalaali, toGregorian, isLeapJalaaliYear, jalaaliMonthLength } from "jalaali-js";

export { isLeapJalaaliYear } from "jalaali-js";

export function isLeapJalali(jy: number): boolean {
  return isLeapJalaaliYear(jy);
}

export function jalaliMonthLengthJal(jy: number, jm: number): number {
  return jalaaliMonthLength(jy, jm);
}

export function toJalaliOf(d: Date): { jy: number; jm: number; jd: number } {
  return toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const g = toGregorian(jy, jm, jd);
  return new Date(g.gy, g.gm - 1, g.gd);
}

/* ===== نام‌های فارسی ===== */
export const J_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
/** روزهای هفته از شنبه — متناسب با index روز هفته جیم */
export const WEEK_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];

/* ===== تاریخ ISO محلی ===== */

/** yyyy-mm-dd به وقت محلی */
export function isoOf(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isoToday(): string {
  return isoOf(new Date());
}

export function isoAddDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return isoOf(d);
}

/** شنبه‌ی همان هفته (هفته فارسی از شنبه شروع می‌شود) */
export function isoWeekStart(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  // JS: یکشنبه=۰ … شنبه=۶ → شنبه باید صفر شود
  const shift = (d.getDay() + 1) % 7;
  return isoAddDays(iso, -shift);
}

/** weekday index از شنبه (۰) تا جمعه (۶) */
export function faWeekdayIndex(iso: string): number {
  const d = new Date(iso + "T12:00:00");
  return (d.getDay() + 1) % 7;
}

/* ===== قالب‌بندی فارسی ===== */
import { faDigits, faNum } from "./utils";

/** «۱۴۰۵/۰۹/۲۵» */
export function faShortDate(iso: string): string {
  const { jy, jm, jd } = toJalaliOf(new Date(iso + "T12:00:00"));
  const p = (n: number) => String(n).padStart(2, "0");
  return faDigits(`${jy}/${p(jm)}/${p(jd)}`);
}

/** «۲۵ آذر ۱۴۰۵» */
export function faDate(iso: string): string {
  const { jy, jm, jd } = toJalaliOf(new Date(iso + "T12:00:00"));
  return `${faNum(jd)} ${J_MONTHS[jm - 1]} ${faDigits(String(jy))}`;
}

/** «چهارشنبه ۲۵ آذر ۱۴۰۵» */
export function faFullDate(iso: string): string {
  return `${WEEK_DAYS[faWeekdayIndex(iso)]} ${faDate(iso)}`;
}

/** «آذر ۱۴۰۵» — عنوان ماه برای گروه‌بندی */
export function faMonthLabel(iso: string): string {
  const { jy, jm } = toJalaliOf(new Date(iso + "T12:00:00"));
  return `${J_MONTHS[jm - 1]} ${faDigits(String(jy))}`;
}

export function faWeekday(iso: string): string {
  return WEEK_DAYS[faWeekdayIndex(iso)];
}

/** «۱۴:۰۵» با ارقام فارسی */
export function faTime(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return faDigits(`${p(d.getHours())}:${p(d.getMinutes())}`);
}

/** برچسب هفته: «۲۵ آذر» (شنبه‌ی آن هفته) */
export function faWeekLabel(weekStartIso: string): string {
  const { jm, jd } = toJalaliOf(new Date(weekStartIso + "T12:00:00"));
  return `${faNum(jd)} ${J_MONTHS[jm - 1]}`;
}
