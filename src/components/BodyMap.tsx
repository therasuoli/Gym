/* نقشه بدن تعاملی — جلو و پشت با انتخاب عضله */
"use client";

import type { Muscle } from "@/lib/types";
import { MUSCLE_LABEL } from "@/lib/labels";

interface Shape {
  cx: number; cy: number; rx: number; ry: number; rot?: number;
}

/* شکل عضله‌ها روی فیگور جلو (مختصات پایه؛ پشت با انتقال x+110) */
const FRONT: Partial<Record<Muscle, Shape[]>> = {
  neck: [{ cx: 55, cy: 20.5, rx: 4.6, ry: 3.2 }],
  shoulders: [
    { cx: 39.5, cy: 28.5, rx: 5.2, ry: 4.8 },
    { cx: 70.5, cy: 28.5, rx: 5.2, ry: 4.8 },
  ],
  chest: [
    { cx: 47.5, cy: 33, rx: 8.2, ry: 6, rot: 12 },
    { cx: 62.5, cy: 33, rx: 8.2, ry: 6, rot: -12 },
  ],
  abs: [
    { cx: 55, cy: 43, rx: 7.2, ry: 2.9 },
    { cx: 55, cy: 49.5, rx: 7, ry: 2.9 },
    { cx: 55, cy: 56, rx: 6.6, ry: 2.9 },
  ],
  obliques: [
    { cx: 44.5, cy: 50, rx: 3.1, ry: 8.5, rot: 8 },
    { cx: 65.5, cy: 50, rx: 3.1, ry: 8.5, rot: -8 },
  ],
  biceps: [
    { cx: 33.5, cy: 40, rx: 4, ry: 6.5, rot: 12 },
    { cx: 76.5, cy: 40, rx: 4, ry: 6.5, rot: -12 },
  ],
  forearms: [
    { cx: 30.5, cy: 54.5, rx: 3.4, ry: 7.5, rot: 14 },
    { cx: 79.5, cy: 54.5, rx: 3.4, ry: 7.5, rot: -14 },
  ],
  quads: [
    { cx: 48.8, cy: 80, rx: 6.4, ry: 14, rot: -4 },
    { cx: 61.2, cy: 80, rx: 6.4, ry: 14, rot: 4 },
  ],
  adductors: [
    { cx: 53.4, cy: 74, rx: 2.6, ry: 10 },
    { cx: 56.6, cy: 74, rx: 2.6, ry: 10 },
  ],
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  neck: [{ cx: 55, cy: 20.5, rx: 4.6, ry: 3.2 }],
  traps: [
    { cx: 48, cy: 26, rx: 8.5, ry: 5, rot: -28 },
    { cx: 62, cy: 26, rx: 8.5, ry: 5, rot: 28 },
  ],
  shoulders: [
    { cx: 39.5, cy: 29.5, rx: 4.8, ry: 4.4 },
    { cx: 70.5, cy: 29.5, rx: 4.8, ry: 4.4 },
  ],
  lats: [
    { cx: 48.5, cy: 40, rx: 8, ry: 9.5, rot: 22 },
    { cx: 61.5, cy: 40, rx: 8, ry: 9.5, rot: -22 },
  ],
  triceps: [
    { cx: 33.5, cy: 41.5, rx: 4.2, ry: 6.8, rot: 12 },
    { cx: 76.5, cy: 41.5, rx: 4.2, ry: 6.8, rot: -12 },
  ],
  forearms: [
    { cx: 30.5, cy: 55.5, rx: 3.4, ry: 7.5, rot: 14 },
    { cx: 79.5, cy: 55.5, rx: 3.4, ry: 7.5, rot: -14 },
  ],
  lowerBack: [{ cx: 55, cy: 52.5, rx: 6.8, ry: 5.5 }],
  glutes: [
    { cx: 50, cy: 66, rx: 7.2, ry: 6.4, rot: -8 },
    { cx: 60, cy: 66, rx: 7.2, ry: 6.4, rot: 8 },
  ],
  hamstrings: [
    { cx: 48.8, cy: 82, rx: 6.2, ry: 13.5, rot: -4 },
    { cx: 61.2, cy: 82, rx: 6.2, ry: 13.5, rot: 4 },
  ],
  calves: [
    { cx: 48.2, cy: 104, rx: 4.4, ry: 10.5, rot: -4 },
    { cx: 61.8, cy: 104, rx: 4.4, ry: 10.5, rot: 4 },
  ],
};

/* اسکلت بدن — مسیرهای خطوط دست و پا و بدن */
const TORSO = "M46,20 Q55,16.5 64,20 L68.5,29 L67,38.5 L62,61 Q55,64.5 48,61 L43,38.5 L41.5,29 Z";
const PELVIS = "M47.5,61 L62.5,61 L61,70.5 L49,70.5 Z";
const ARM_L = "M41,29 C37,36.5 35,43 33,49.5 C31.5,54.5 30.5,58.5 29.5,62";
const ARM_R = "M69,29 C73,36.5 75,43 77,49.5 C78.5,54.5 79.5,58.5 80.5,62";
const LEG_L = "M51.5,70 C51.5,82 51,92 50.5,101 C50.2,108 49.8,114 49.5,119.5";
const LEG_R = "M58.5,70 C58.5,82 59,92 59.5,101 C59.8,108 60.2,114 60.5,119.5";

function Figure({
  back, shapes, isActive, heatOf, onToggle, interactive,
}: {
  back: boolean;
  shapes: Partial<Record<Muscle, Shape[]>>;
  isActive: (m: Muscle) => boolean;
  heatOf: (m: Muscle) => number;
  onToggle: (m: Muscle) => void;
  interactive: boolean;
}) {
  /* هر فیگور SVG مستقل خودش را دارد؛ انتقال لازم نیست */
  const dx = 0;
  return (
    <svg viewBox="0 0 110 132" className="h-full w-auto" role="img" aria-label={back ? "نمای پشت" : "نمای جلو"}>
      {/* سر */}
      <circle cx={55 + dx} cy={11} r={7} fill="var(--surface2)" stroke="var(--muted)" strokeWidth={1.2} strokeOpacity={0.55} />
      {/* تنه و لگن */}
      <path d={TORSO} transform={`translate(${dx},0)`} fill="var(--surface2)" stroke="var(--muted)" strokeWidth={1.2} strokeOpacity={0.55} strokeLinejoin="round" />
      <path d={PELVIS} transform={`translate(${dx},0)`} fill="var(--surface2)" stroke="var(--muted)" strokeWidth={1.2} strokeOpacity={0.55} strokeLinejoin="round" />
      {/* دست و پا — دو لایه: خط بیرونی و بدنه داخلی */}
      <g transform={`translate(${dx},0)`} fill="none" strokeLinecap="round">
        <g stroke="var(--muted)" strokeOpacity={0.5}>
          <path d={ARM_L} strokeWidth={8} />
          <path d={ARM_R} strokeWidth={8} />
          <path d={LEG_L} strokeWidth={11} />
          <path d={LEG_R} strokeWidth={11} />
        </g>
        <g stroke="var(--surface2)">
          <path d={ARM_L} strokeWidth={6.2} />
          <path d={ARM_R} strokeWidth={6.2} />
          <path d={LEG_L} strokeWidth={9} />
          <path d={LEG_R} strokeWidth={9} />
        </g>
      </g>
      {/* عضله‌ها */}
      {(Object.entries(shapes) as [Muscle, Shape[]][]).map(([m, list]) => {
        const active = isActive(m);
        const heat = heatOf(m);
        return (
          <g
            key={m}
            className="bm-btn"
            onClick={interactive ? () => onToggle(m) : undefined}
            style={{ cursor: interactive ? "pointer" : "default" }}
          >
            <title>{MUSCLE_LABEL[m]}</title>
            {list.map((s, i) => (
              <ellipse
                key={i}
                cx={s.cx + dx} cy={s.cy} rx={s.rx} ry={s.ry}
                transform={`rotate(${s.rot ?? 0} ${s.cx + dx} ${s.cy})`}
                fill={active ? "var(--brand)" : heat > 0 ? "var(--brand)" : "var(--muscle)"}
                fillOpacity={active ? 1 : heat > 0 ? 0.45 + heat * 0.55 : 0.75}
                stroke={active ? "var(--brand2)" : "var(--line)"}
                strokeWidth={active ? 1.2 : 0.8}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function BodyMap({
  selected = [], onToggle, heat, className = "", interactive = true,
}: {
  selected?: Muscle[]; onToggle?: (m: Muscle) => void; heat?: Record<string, number>;
  className?: string; interactive?: boolean;
}) {
  const toggle = (m: Muscle) => onToggle?.(m);
  const isActive = (m: Muscle) => selected.includes(m);
  const heatOf = (m: Muscle) => (interactive ? 0 : Math.max(0, Math.min(1, heat?.[m] ?? 0)));
  return (
    <div className={className}>
      <style>{`.bm-btn{transition:filter .15s}.bm-btn:hover{filter:brightness(1.3)}`}</style>
      <div className="flex items-stretch justify-center gap-3">
        <div className="flex flex-col items-center gap-1.5 flex-1 max-w-[190px]">
          <div className="h-52 sm:h-60 w-full flex justify-center">
            <Figure back={false} shapes={FRONT} isActive={isActive} heatOf={heatOf} onToggle={toggle} interactive={interactive} />
          </div>
          <span className="text-[11px] font-semibold text-muted">نمای جلو</span>
        </div>
        <div className="w-px bg-line" />
        <div className="flex flex-col items-center gap-1.5 flex-1 max-w-[190px]">
          <div className="h-52 sm:h-60 w-full flex justify-center">
            <Figure back={true} shapes={BACK} isActive={isActive} heatOf={heatOf} onToggle={toggle} interactive={interactive} />
          </div>
          <span className="text-[11px] font-semibold text-muted">نمای پشت</span>
        </div>
      </div>
    </div>
  );
}