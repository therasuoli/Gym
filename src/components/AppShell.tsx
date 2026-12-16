/* پوسته اصلی اپ — سایدبار دسکتاپ، ناوبری موبایل، توست، تایمر استراحت شناور و خوش‌آمدگویی */
"use client";

import { useEffect, useState } from "react";
import {
  BookOpen, ClipboardList, Dumbbell, Home, LayoutGrid, Pause, Play,
  Scale, Settings, Timer, TrendingUp, UtensilsCrossed, X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useGym } from "@/lib/store";
import { useNav, type ViewKey } from "@/lib/nav";
import { Btn, Field, Modal, Ring, inputCls } from "./ui";
import { beep, mmss } from "@/lib/utils";

/* ===== لوگو ===== */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="لوگوی جیم">
      <defs>
        <linearGradient id="gym-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="13" fill="url(#gym-logo-g)" />
      <g fill="#fff">
        <rect x="17" y="21.5" width="14" height="5" rx="1.6" />
        <rect x="11" y="15" width="5" height="18" rx="2" />
        <rect x="32" y="15" width="5" height="18" rx="2" />
        <rect x="6.5" y="19" width="3.5" height="10" rx="1.5" />
        <rect x="38" y="19" width="3.5" height="10" rx="1.5" />
      </g>
    </svg>
  );
}

/* ===== عنوان نماها ===== */
export const VIEW_TITLES: Record<ViewKey, string> = {
  home: "خانه",
  train: "تمرین",
  library: "کتابخانه حرکات",
  routines: "برنامه‌ها",
  progress: "پیشرفت",
  nutrition: "تغذیه",
  body: "بدن",
  settings: "تنظیمات",
};

const NAV: { key: ViewKey; label: string; icon: ReactNode }[] = [
  { key: "home", label: "خانه", icon: <Home size={18} /> },
  { key: "train", label: "تمرین", icon: <Dumbbell size={18} /> },
  { key: "library", label: "کتابخانه", icon: <BookOpen size={18} /> },
  { key: "routines", label: "برنامه‌ها", icon: <ClipboardList size={18} /> },
  { key: "progress", label: "پیشرفت", icon: <TrendingUp size={18} /> },
  { key: "nutrition", label: "تغذیه", icon: <UtensilsCrossed size={18} /> },
  { key: "body", label: "بدن", icon: <Scale size={18} /> },
  { key: "settings", label: "تنظیمات", icon: <Settings size={18} /> },
];

const BOTTOM_KEYS: ViewKey[] = ["home", "train", "progress", "nutrition"];
const MORE_KEYS: ViewKey[] = ["library", "routines", "body", "settings"];

/* ===== توست ===== */
function Toaster() {
  const toast = useGym((s) => s.toast);
  const clearToast = useGym((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 3600);
    return () => clearTimeout(t);
  }, [toast, clearToast]);
  if (!toast) return null;
  const tones = {
    ok: "border-good/40 text-good",
    bad: "border-bad/40 text-bad",
    info: "border-info/40 text-info",
  }[toast.kind ?? "ok"];
  return (
    <div className="fixed top-3 inset-x-0 z-[70] flex justify-center px-4 pointer-events-none">
      <div
        key={toast.id}
        className={`anim-pop pointer-events-auto flex items-center gap-2 max-w-sm rounded-xl border bg-surface/90 backdrop-blur px-4 h-10 text-[13px] font-semibold shadow-xl ${tones}`}
      >
        {toast.text}
      </div>
    </div>
  );
}

/* ===== تایمر استراحت شناور ===== */
function RestTimer() {
  const rest = useGym((s) => s.rest);
  const [now, setNow] = useState(() => Date.now());
  const active = !!rest;

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      const r = useGym.getState().rest;
      if (!r) return;
      if (r.pausedRemaining == null && r.endAt <= Date.now()) {
        if (useGym.getState().settings.sound) {
          beep(880, 160, 0.22);
          setTimeout(() => beep(880, 160, 0.22), 210);
          setTimeout(() => beep(1175, 340, 0.24), 420);
        }
        useGym.getState().stopRest();
        useGym.getState().toastIt("استراحت تمام شد — ست بعدی!", "info");
      } else {
        setNow(Date.now());
      }
    }, 250);
    return () => clearInterval(t);
  }, [active]);

  if (!rest) return null;
  const paused = rest.pausedRemaining != null;
  const remaining = paused ? (rest.pausedRemaining ?? 0) : Math.max(0, (rest.endAt - now) / 1000);
  const progress = rest.total > 0 ? remaining / rest.total : 0;

  return (
    <div className="fixed z-40 top-[4.4rem] lg:top-auto lg:bottom-4 lg:end-4 inset-x-0 lg:inset-x-auto flex justify-center lg:justify-end pointer-events-none">
      <div className="pointer-events-auto anim-pop flex items-center gap-2 bg-surface/92 backdrop-blur border border-brand/40 rounded-2xl ps-2 pe-2.5 py-1.5 shadow-2xl">
        <Ring value={progress} size={46} stroke={5}>
          <span className="text-[11px] font-extrabold tabular">{mmss(remaining)}</span>
        </Ring>
        <div className="flex items-center gap-1">
          <button
            type="button" title="۳۰ ثانیه اضافه کن"
            onClick={() => useGym.getState().addRest(30)}
            className="h-9 px-2 rounded-lg bg-brand/12 border border-brand/30 text-brand text-xs font-bold hover:bg-brand/20 transition-colors active:scale-90"
          >+۳۰ث</button>
          <button
            type="button" title={paused ? "ادامه" : "توقف"}
            onClick={() => (paused ? useGym.getState().resumeRest() : useGym.getState().pauseRest())}
            className="h-9 w-9 rounded-lg bg-surface2 border border-line text-fg flex items-center justify-center hover:bg-line transition-colors active:scale-90"
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            type="button" title="بستن تایمر"
            onClick={() => useGym.getState().stopRest()}
            className="h-9 w-9 rounded-lg bg-surface2 border border-line text-muted flex items-center justify-center hover:text-bad hover:border-bad/40 transition-colors active:scale-90"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== خوش‌آمد اولین اجرا ===== */
function Welcome() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const sessions = useGym((s) => s.sessions);
  const setProfile = useGym((s) => s.setProfile);

  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem("gym-intro") === "1";
    } catch { /*ignore*/ }
    if (!seen && sessions.length === 0) setOpen(true);
    setReady(true);
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  const close = () => {
    try { localStorage.setItem("gym-intro", "1"); } catch { /*ignore*/ }
    setOpen(false);
  };

  if (!ready || !open) return null;

  return (
    <Modal open onClose={close} title="به جیم خوش آمدید">
      <div className="flex flex-col items-center text-center gap-3 pt-1">
        <Logo size={64} />
        <h3 className="font-extrabold text-lg">دفترچه تمرین باشگاه، فارسی</h3>
        <p className="text-[13px] text-muted leading-6">
          عضله‌ها را از نقشه بدن انتخاب کن، ست‌ها را ثبت کن و پیشرفت‌ات را در نمودارها ببین.
          بدون حساب کاربری — همه‌ی داده‌ها فقط روی همین دستگاه ذخیره می‌شود.
        </p>
        <div className="w-full mt-2 text-right">
          <Field label="اسمت چیست؟ (دلخواه)">
            <input
              value={name} onChange={(e) => setName(e.target.value)}
              placeholder="مثلاً علی" className={inputCls} maxLength={24}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full mt-3">
          <Btn
            variant="soft" size="lg"
            onClick={() => {
              if (name.trim()) setProfile({ name: name.trim() });
              useGym.getState().resetAll(true);
              close();
            }}
          >
            داده نمونه بگذار
          </Btn>
          <Btn
            variant="primary" size="lg"
            onClick={() => {
              if (name.trim()) setProfile({ name: name.trim() });
              close();
            }}
          >
            شروع خالی
          </Btn>
        </div>
        <p className="text-[11px] text-muted">بعداً از تنظیمات هم می‌توانی داده نمونه بارگذاری یا همه‌چیز را پاک کنی.</p>
      </div>
    </Modal>
  );
}

/* ===== پوسته ===== */
export function AppShell({ children }: { children: ReactNode }) {
  const view = useNav((s) => s.view);
  const goto = useNav((s) => s.goto);
  const hasActive = useGym((s) => !!s.activeSession);
  const [moreOpen, setMoreOpen] = useState(false);

  const pick = (k: ViewKey) => {
    goto(k);
    setMoreOpen(false);
  };

  return (
    <div className="min-h-dvh">
      {/* سایدبار دسکتاپ */}
      <aside className="hidden lg:flex fixed inset-y-0 start-0 z-40 w-60 flex-col border-e border-line bg-surface/55 backdrop-blur px-3.5 py-5">
        <div className="flex items-center gap-3 px-1.5">
          <Logo size={42} />
          <div>
            <p className="font-extrabold text-lg leading-6">جیم</p>
            <p className="text-[11px] text-muted">دفترچه تمرین باشگاه</p>
          </div>
        </div>

        {hasActive && (
          <button
            type="button" onClick={() => pick("train")}
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-brand/40 bg-brand/10 p-3 text-right anim-pop hover:bg-brand/15 transition-colors"
          >
            <span className="h-8 w-8 rounded-lg bg-brand text-white flex items-center justify-center shrink-0 anim-pulse">
              <Timer size={16} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-xs font-bold text-brand">جلسه در جریان</span>
              <span className="block text-[10px] text-muted mt-0.5">ادامه بده</span>
            </span>
          </button>
        )}

        <nav className="mt-4 flex flex-col gap-0.5">
          {NAV.map((n) => {
            const on = view === n.key;
            return (
              <button
                key={n.key} type="button" onClick={() => pick(n.key)}
                className={`flex items-center gap-3 h-11 rounded-xl px-3 text-[13px] font-semibold transition-all ${
                  on
                    ? "bg-brand/12 text-brand border border-brand/25"
                    : "text-muted hover:text-fg hover:bg-surface2 border border-transparent"
                }`}
              >
                <span className={on ? "text-brand" : "text-muted"}>{n.icon}</span>
                {n.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto px-1.5 text-[11px] text-muted leading-5">
          نسخه ۱٫۰٫۰ — داده‌ها فقط روی این دستگاه
        </div>
      </aside>

      {/* هدر موبایل */}
      <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center gap-2.5 px-4 border-b border-line bg-surface/85 backdrop-blur">
        <Logo size={30} />
        <span className="font-extrabold">جیم</span>
        <span className="text-[11px] text-muted mt-0.5">{VIEW_TITLES[view]}</span>
        {hasActive && (
          <button
            type="button" onClick={() => pick("train")}
            className="ms-auto flex items-center gap-1.5 rounded-lg border border-brand/40 bg-brand/10 text-brand text-[11px] font-bold px-2.5 h-8 anim-pulse"
          >
            <Timer size={13} /> جلسه فعال
          </button>
        )}
      </header>

      {/* محتوا */}
      <main className="lg:ps-60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-28 lg:pb-12">{children}</div>
      </main>

      {/* ناوبری موبایل */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {BOTTOM_KEYS.map((k) => {
            const n = NAV.find((x) => x.key === k)!;
            const on = view === k;
            return (
              <button
                key={k} type="button" onClick={() => pick(k)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
                  on ? "text-brand" : "text-muted"
                }`}
              >
                {n.icon}
                {n.label}
              </button>
            );
          })}
          <button
            type="button" onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
              MORE_KEYS.includes(view) ? "text-brand" : "text-muted"
            }`}
          >
            <LayoutGrid size={18} />
            بیشتر
          </button>
        </div>
      </nav>

      {/* منوی بیشتر موبایل */}
      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="بخش‌های دیگر">
        <div className="grid grid-cols-2 gap-2.5">
          {MORE_KEYS.map((k) => {
            const n = NAV.find((x) => x.key === k)!;
            return (
              <button
                key={k} type="button" onClick={() => pick(k)}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface2/60 p-3.5 text-right hover:border-brand/40 hover:bg-brand/8 transition-colors"
              >
                <span className="h-10 w-10 rounded-xl bg-surface border border-line flex items-center justify-center text-muted">{n.icon}</span>
                <span className="text-[13px] font-bold">{n.label}</span>
              </button>
            );
          })}
        </div>
      </Modal>

      <RestTimer />
      <Toaster />
      <Welcome />
    </div>
  );
}
