/* اجزای مشترک رابط کاربری جیم */
"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { faNum } from "@/lib/utils";

/* ===== کارت ===== */
export function Card({
  title, subtitle, action, children, className = "", pad = true,
}: {
  title?: ReactNode; subtitle?: string; action?: ReactNode;
  children?: ReactNode; className?: string; pad?: boolean;
}) {
  return (
    <section className={`bg-surface border border-line rounded-2xl ${pad ? "p-4 sm:p-5" : ""} ${className}`}>
      {(title || action) && (
        <header className={`flex items-center justify-between gap-3 ${pad ? "mb-4" : "p-4 pb-0 sm:p-5 sm:pb-4"}`}>
          <div className="min-w-0">
            <h2 className="font-bold text-[15px] leading-6 text-fg truncate">{title}</h2>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/* ===== دکمه ===== */
type BtnVariant = "primary" | "soft" | "ghost" | "danger" | "outline";
export function Btn({
  children, onClick, variant = "soft", size = "md", className = "", disabled, title, type = "button",
}: {
  children: ReactNode; onClick?: () => void; variant?: BtnVariant; size?: "sm" | "md" | "lg";
  className?: string; disabled?: boolean; title?: string; type?: "button" | "submit";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none select-none";
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-[13px]", lg: "h-12 px-6 text-sm" }[size];
  const styles: Record<BtnVariant, string> = {
    primary: "bg-brand text-white hover:bg-brand2 shadow-[0_6px_18px_-6px_var(--brand)]",
    soft: "bg-surface2 text-fg hover:bg-line border border-line",
    ghost: "text-muted hover:text-fg hover:bg-surface2",
    danger: "bg-bad/12 text-bad border border-bad/30 hover:bg-bad/20",
    outline: "border border-brand/50 text-brand hover:bg-brand/10",
  };
  return (
    <button type={type} title={title} onClick={onClick} disabled={disabled} className={`${base} ${sizes} ${styles[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function IconBtn({
  children, onClick, className = "", title, tone = "default",
}: {
  children: ReactNode; onClick?: () => void; className?: string; title?: string; tone?: "default" | "danger" | "brand";
}) {
  const tones = {
    default: "text-muted hover:text-fg hover:bg-surface2",
    danger: "text-bad/80 hover:text-bad hover:bg-bad/10",
    brand: "text-brand hover:bg-brand/10",
  }[tone];
  return (
    <button
      type="button" title={title} onClick={onClick}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all active:scale-90 ${tones} ${className}`}
    >
      {children}
    </button>
  );
}

/* ===== چیپ و سگمنت ===== */
export function Chip({
  children, active, onClick, tone = "default", className = "",
}: {
  children: ReactNode; active?: boolean; onClick?: () => void; tone?: "default" | "brand" | "good"; className?: string;
}) {
  const base = "inline-flex items-center gap-1.5 rounded-full px-3 h-7 text-xs font-medium transition-all whitespace-nowrap";
  const styles = active
    ? tone === "brand"
      ? "bg-brand text-white"
      : tone === "good"
        ? "bg-good/15 text-good border border-good/30"
        : "bg-brand/15 text-brand border border-brand/30"
    : "bg-surface2 text-muted border border-line hover:text-fg hover:border-muted/40";
  return (
    <button type="button" onClick={onClick} className={`${base} ${onClick ? "" : "pointer-events-none"} ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Segmented<T extends string>({
  options, value, onChange, className = "",
}: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string;
}) {
  return (
    <div className={`inline-flex bg-surface2 border border-line rounded-xl p-1 gap-1 ${className}`}>
      {options.map((o) => (
        <button
          key={o.value} type="button" onClick={() => onChange(o.value)}
          className={`px-3 h-8 rounded-lg text-xs font-semibold transition-all ${
            value === o.value ? "bg-surface text-fg shadow-sm border border-line" : "text-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ===== آمار ===== */
export function Stat({
  label, value, sub, icon, tone = "default",
}: {
  label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode;
  tone?: "default" | "brand" | "good" | "gold" | "info";
}) {
  const tones = {
    default: "text-fg",
    brand: "text-brand",
    good: "text-good",
    gold: "text-gold",
    info: "text-info",
  }[tone];
  return (
    <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center gap-2 text-muted text-xs">
        {icon && <span className="text-muted/80">{icon}</span>}
        <span className="truncate">{label}</span>
      </div>
      <div className={`text-xl sm:text-2xl font-extrabold tabular leading-none ${tones}`}>{value}</div>
      {sub && <div className="text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

/* ===== حلقه پیشرفت ===== */
export function Ring({
  value, size = 96, stroke = 9, color = "var(--brand)", track = "var(--surface2)", children, className = "",
}: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode; className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="ring-t"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

/* ===== نوار پیشرفت افقی ===== */
export function Bar({ value, color = "var(--brand)", height = 8, className = "" }: { value: number; color?: string; height?: number; className?: string }) {
  return (
    <div className={`w-full bg-surface2 rounded-full overflow-hidden ${className}`} style={{ height }}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, background: color }}
      />
    </div>
  );
}

/* ===== مودال ===== */
export function Modal({
  open, onClose, title, children, wide = false,
}: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={onClose} />
      <div
        className={`relative w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-md"} max-h-[88dvh] flex flex-col
          bg-surface border border-line rounded-t-3xl sm:rounded-2xl shadow-2xl anim-pop`}
      >
        <header className="flex items-center justify-between gap-3 px-5 h-14 border-b border-line shrink-0">
          <h3 className="font-bold text-[15px] truncate">{title}</h3>
          <IconBtn onClick={onClose} title="بستن"><X size={17} /></IconBtn>
        </header>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

/* ===== فیلدها ===== */
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-muted mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-muted mt-1">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "w-full h-10 px-3 bg-surface2 border border-line rounded-xl text-[13px] text-fg placeholder:text-muted/60 focus:border-brand/60 outline-none transition-colors";

export function NumStepper({
  value, onChange, step = 1, min = 0, max = 9999, decimals = 0, unit, width = "4.5rem",
}: {
  value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number;
  decimals?: number; unit?: string; width?: string;
}) {
  const fmt = (n: number) => faNum(n, decimals);
  return (
    <div className="inline-flex items-center gap-1" dir="ltr">
      <button
        type="button" onClick={() => onChange(Math.max(min, +(value - step).toFixed(3)))}
        className="h-9 w-9 shrink-0 rounded-xl bg-surface2 border border-line text-fg text-lg font-bold hover:bg-line transition-colors active:scale-90"
        aria-label="کمتر"
      >−</button>
      <div className="relative">
        <input
          type="number" inputMode="decimal" value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const n = parseFloat(e.target.value);
            onChange(Number.isNaN(n) ? 0 : Math.min(max, Math.max(min, n)));
          }}
          className={`h-9 text-center bg-surface2 border border-line rounded-xl text-[13px] font-bold tabular
            focus:border-brand/60 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
          style={{ width }}
        />
        {unit && <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-muted pointer-events-none">{unit}</span>}
      </div>
      <button
        type="button" onClick={() => onChange(Math.min(max, +(value + step).toFixed(3)))}
        className="h-9 w-9 shrink-0 rounded-xl bg-brand/15 border border-brand/30 text-brand text-lg font-bold hover:bg-brand/25 transition-colors active:scale-90"
        aria-label="بیشتر"
      >+</button>
    </div>
  );
}

/* ===== حالت خالی ===== */
export function Empty({
  icon, title, desc, action,
}: {
  icon: ReactNode; title: string; desc?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 gap-3">
      <div className="h-14 w-14 rounded-2xl bg-surface2 border border-line flex items-center justify-center text-muted">{icon}</div>
      <div>
        <p className="font-bold text-[15px]">{title}</p>
        {desc && <p className="text-xs text-muted mt-1 leading-5 max-w-[36ch] mx-auto">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/* ===== عنوان بخش ===== */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-3 mt-1">
      <h2 className="text-[15px] font-bold flex items-center gap-2">{children}</h2>
      {action}
    </div>
  );
}

/* ===== برچسب کوچک ===== */
export function Tag({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "brand" | "good" | "bad" | "info" | "gold" }) {
  const tones = {
    muted: "bg-surface2 text-muted border-line",
    brand: "bg-brand/12 text-brand border-brand/25",
    good: "bg-good/12 text-good border-good/25",
    bad: "bg-bad/12 text-bad border-bad/25",
    info: "bg-info/12 text-info border-info/25",
    gold: "bg-gold/12 text-gold border-gold/25",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-lg border px-2 h-6 text-[11px] font-semibold ${tones}`}>{children}</span>;
}