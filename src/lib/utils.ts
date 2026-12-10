/* ابزارهای فارسی: اعداد، تاریخ، وزن، زمان، صدا */

export const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** تبدیل ارقام لاتین به فارسی */
export function faDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
}

/** جداکننده هزارگان فارسی */
export function faNum(n: number, decimals = 0): string {
  if (!isFinite(n)) return "۰";
  const neg = n < 0 ? "−" : "";
  const fixed = Math.abs(n).toFixed(decimals);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  const out = dec ? `${grouped}٫${dec}` : grouped;
  return neg + faDigits(out);
}

/** عدد کوتاه بدون جداکننده (برای ستون‌ها و ورودی نمایش) */
export function faSimple(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  return faDigits(decimals ? fixed : Math.round(n).toString());
}

/** kg ↔ lb */
export function kgToUnit(kg: number, unit: "kg" | "lb"): number {
  return unit === "kg" ? kg : kg * 2.2046226;
}
export function unitToKg(v: number, unit: "kg" | "lb"): number {
  return unit === "kg" ? v : v / 2.2046226;
}
export function unitLabel(unit: "kg" | "lb"): string {
  return unit === "kg" ? "کیلوگرم" : "پوند";
}
export function unitShort(unit: "kg" | "lb"): string {
  return unit === "kg" ? "kg" : "lb";
}

/** نمایش وزن با واحد کاربر */
export function w(kg: number, unit: "kg" | "lb", decimals = 1): string {
  const v = kgToUnit(kg, unit);
  const d = v % 1 === 0 || decimals === 0 ? (v % 1 === 0 ? 0 : decimals) : decimals;
  return faNum(v, d) + " " + unitShort(unit);
}

/** تناژ به تن */
export function tonnage(kg: number): string {
  return faNum(kg / 1000, 1);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** مدت زمان به متن فارسی: «۱ ساعت و ۲۳ دقیقه» */
export function durText(ms: number): string {
  const m = Math.round(ms / 60000);
  if (m < 1) return "کمتر از یک دقیقه";
  if (m < 60) return `${faNum(m)} دقیقه`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return mm ? `${faNum(h)} ساعت و ${faNum(mm)} دقیقه` : `${faNum(h)} ساعت`;
}

/** زمان تایمر «۰۴:۵۹» */
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return faDigits(`${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`);
}

/** «۳ روز پیش» نسبت به امروز */
export function relDays(iso: string, todayIso: string): string {
  const diff = Math.round(
    (new Date(todayIso + "T12:00:00").getTime() - new Date(iso + "T12:00:00").getTime()) / 86400000
  );
  if (diff === 0) return "امروز";
  if (diff === 1) return "دیروز";
  if (diff === 2) return "پریروز";
  if (diff < 7) return `${faNum(diff)} روز پیش`;
  if (diff < 30) return `${faNum(Math.floor(diff / 7))} هفته پیش`;
  return `${faNum(Math.floor(diff / 30))} ماه پیش`;
}

/** بوق ساده با WebAudio (بدون فایل صوتی) */
let audioCtx: AudioContext | null = null;
export function beep(freq = 880, ms = 180, vol = 0.18): void {
  try {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx ?? new Ctx();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch {
    /* بی‌صدا */
  }
}

/** دانلود فایل متنی */
export function downloadText(filename: string, text: string, mime = "application/json"): void {
  const blob = new Blob([text], { type: mime + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** سرعت رندر پارس متنی فارسی برای جست‌وجو */
export function normFa(s: string): string {
  return s
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/\u200c/g, " ")
    .trim();
}

export function pct(a: number, b: number): number {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}
