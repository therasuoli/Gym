/* انیمیشن تصویری حرکات — فیگورهای SVG متحرک برای آموزش مبتدی‌ها */
"use client";

import type { CSSProperties } from "react";
import type { Exercise } from "@/lib/types";

export type Pattern =
  | "bench" | "fly" | "pushup" | "dip" | "pullup" | "hangraise" | "pulldown"
  | "seatedrow" | "row" | "raise" | "ohp" | "curl" | "pushdown" | "shrug"
  | "squat" | "lunge" | "hinge" | "legpress" | "legext" | "legcurl"
  | "calf" | "hipthrust" | "plank" | "crunch" | "legraise";

type Anim = [name: string, from: string, to: string];
type Fig = { el: React.ReactNode; anims: Anim[] };

const BODY = "var(--fg)";
const DIM = "var(--muted)";
const BRAND = "var(--brand)";
const LINE = "var(--line)";
const INFO = "var(--info)";

const an = (n: string, ox: number, oy: number, dur = 2.6): CSSProperties => ({
  transformBox: "view-box",
  transformOrigin: `${ox}px ${oy}px`,
  animation: `${n} var(--d, ${dur}s) ease-in-out infinite alternate`,
});

const L = (x1: number, y1: number, x2: number, y2: number, w = 7, c = BODY, o = 1) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />
);
const Pth = (d: string, w = 7, c = BODY, o = 1) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const J = (x: number, y: number, r = 4.5, c = BODY, o = 1) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} />;
const Head = (x: number, y: number, r = 9) => <circle cx={x} cy={y} r={r} fill={BODY} />;
const ground = () => L(22, 158, 178, 158, 2.5, LINE);

/* وزنه‌ها — نمای از پهلو */
const plate = (x: number, y: number, r = 8) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={BRAND} />
    <circle cx={x} cy={y} r={r * 0.4} fill="var(--surface)" />
  </g>
);
const barStub = (x: number, y: number) => L(x - 12, y, x + 12, y, 3.5, DIM);

const dumbbell = (x: number, y: number, vertical = false) =>
  vertical ? (
    <g>
      {L(x, y - 11, x, y + 11, 4, BRAND)}
      {L(x - 3, y - 11, x - 3, y + 11, 7, BRAND)}
      {L(x + 3, y - 11, x + 3, y + 11, 7, BRAND)}
    </g>
  ) : (
    <g>
      {L(x - 11, y, x + 11, y, 4, BRAND)}
      {L(x - 11, y - 3, x - 11, y + 3, 7, BRAND)}
      {L(x + 11, y - 3, x + 11, y + 3, 7, BRAND)}
    </g>
  );

/* ===== بدن ایستاده پایه (بدون دست‌ها) ===== */
const standBody = () => (
  <g>
    <g opacity={0.4}>
      {L(96, 92, 96, 126)}
      {L(96, 126, 96, 156)}
      {L(96, 156, 106, 156, 5)}
    </g>
    {L(103, 92, 103, 126)}
    {L(103, 126, 103, 156)}
    {L(103, 156, 113, 156, 5)}
    {J(100, 92)}
  </g>
);

/* ===== الگوهای حرکتی ===== */
const FIGS: Record<Pattern, () => Fig> = {
  /* جلوبازو */
  curl: () => {
    const arm = (x: number, name: string, o = 1) => (
      <g opacity={o}>
        {L(100, 50, x, 74, 6.5)}
        <g style={an(name, x, 74)}>
          {L(x, 74, x, 96, 6.5)}
          {J(x, 96, 3.5)}
          {dumbbell(x, 96, true)}
        </g>
        {J(x, 74, 3.5)}
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {standBody()}
          {arm(96, "ex-fa-far", 0.45)}
          {arm(103, "ex-fa")}
        </g>
      ),
      anims: [["ex-fa", "rotate(3deg)", "rotate(-128deg)"], ["ex-fa-far", "rotate(3deg)", "rotate(-128deg)"]],
    };
  },

  /* پشت‌بازو سیم‌کش */
  pushdown: () => ({
    el: (
      <g>
        {ground()}
        {L(156, 20, 156, 158, 3, DIM, 0.6)}
        <circle cx={156} cy={20} r={4} fill={DIM} />
        {L(156, 22, 122, 66, 2, INFO, 0.7)}
        {standBody()}
        {L(96, 50, 96, 72, 6.5, BODY, 0.45)}
        {L(102, 50, 102, 72, 6.5)}
        {[96, 102].map((x) => (
          <g key={x} style={an("ex-fa", x, 72)} opacity={x === 96 ? 0.45 : 1}>
            {L(x, 72, x, 94, 6.5)}
            {J(x, 94, 4, BRAND)}
          </g>
        ))}
        {Head(100, 37)}
        {J(100, 50)}
        {J(96, 72, 3.5, BODY, 0.45)}
        {J(102, 72, 3.5)}
      </g>
    ),
    anims: [["ex-fa", "rotate(-95deg)", "rotate(-8deg)"]],
  }),

  /* پرس سرشانه */
  ohp: () => {
    const arm = (x: number, o = 1) => (
      <g opacity={o}>
        <g style={an("ex-ua", x, 50)}>
          {L(x, 50, x, 76, 6.5)}
          <g style={an("ex-ffa", x, 76)}>
            {L(x, 76, x, 97, 6.5)}
            {J(x, 98, 3.5)}
            {dumbbell(x, 98)}
          </g>
          {J(x, 76, 3.5)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {standBody()}
          {arm(96, 0.45)}
          {arm(102)}
          {Head(100, 37)}
          {J(100, 50)}
        </g>
      ),
      anims: [["ex-ua", "rotate(-55deg)", "rotate(-152deg)"], ["ex-ffa", "rotate(-14deg)", "rotate(-6deg)"]],
    };
  },

  /* نشر */
  raise: () => {
    const arm = (x: number, o = 1) => (
      <g opacity={o} style={an("ex-arm", x, 50)}>
        {Pth(`M ${x} 50 L ${x + 2} 74 L ${x} 94`, 6.5)}
        {J(x, 94, 3.5)}
        {dumbbell(x, 94)}
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {standBody()}
          {arm(96, 0.45)}
          {arm(102)}
          {Head(100, 37)}
          {J(100, 50)}
        </g>
      ),
      anims: [["ex-arm", "rotate(-4deg)", "rotate(-86deg)"]],
    };
  },

  /* شراگ */
  shrug: () => ({
    el: (
      <g>
        {ground()}
        {standBody()}
        <g style={an("ex-sh", 100, 92, 2.2)}>
          {L(100, 92, 100, 50)}
          {Head(100, 37)}
          {L(98, 50, 98, 96, 6.5, BODY, 0.45)}
          {L(102, 50, 102, 96, 6.5)}
          {J(98, 96, 3.5, BODY, 0.45)}
          {J(102, 96, 3.5)}
          {barStub(100, 98)}
          {plate(88, 98, 8)}
          {plate(112, 98, 8)}
        </g>
        {J(100, 92)}
      </g>
    ),
    anims: [["ex-sh", "translateY(0px)", "translateY(-6px)"]],
  }),

  /* ساق پا */
  calf: () => ({
    el: (
      <g>
        {ground()}
        {standBody()}
        <g style={an("ex-body", 100, 92, 1.8)}>
          {L(100, 92, 100, 50)}
          {Head(100, 37)}
          {L(98, 50, 98, 94, 6.5, BODY, 0.45)}
          {L(102, 50, 102, 94, 6.5)}
          {J(98, 94, 3.5, BODY, 0.45)}
          {J(102, 94, 3.5)}
          {dumbbell(98, 94, true)}
          {dumbbell(102, 94, true)}
        </g>
        <g style={an("ex-foot-far", 106, 156, 1.8)} opacity={0.45}>
          {L(96, 156, 106, 156, 5)}
        </g>
        <g style={an("ex-foot", 113, 156, 1.8)}>
          {L(103, 156, 113, 156, 5)}
        </g>
      </g>
    ),
    anims: [
      ["ex-body", "translateY(0px)", "translateY(-5px)"],
      ["ex-foot", "rotate(0deg)", "rotate(34deg)"],
      ["ex-foot-far", "rotate(0deg)", "rotate(34deg)"],
    ],
  }),

  /* اسکوات */
  squat: () => ({
    el: (
      <g>
        {ground()}
        <g style={an("ex-hip", 100, 92)}>
          <g opacity={0.45}>
            <g style={an("ex-th-far", 96, 92)}>
              {L(96, 92, 96, 126, 6.5)}
              <g style={an("ex-sh-far", 96, 126)}>
                {L(96, 126, 96, 156, 6.5)}
                {L(96, 156, 106, 156, 5)}
              </g>
            </g>
          </g>
          <g style={an("ex-th", 103, 92)}>
            {L(103, 92, 103, 126)}
            <g style={an("ex-shn", 103, 126)}>
              {L(103, 126, 103, 156)}
              {L(103, 156, 113, 156, 5)}
            </g>
          </g>
          <g style={an("ex-torso", 100, 92)}>
            {L(100, 92, 100, 50)}
            {Head(100, 37)}
            {J(100, 50)}
            {barStub(100, 48)}
            {plate(84, 48, 7.5)}
            {plate(116, 48, 7.5)}
          </g>
          {J(100, 92)}
        </g>
      </g>
    ),
    anims: [
      ["ex-hip", "translateY(0px)", "translateY(18px)"],
      ["ex-th", "rotate(0deg)", "rotate(-58deg)"],
      ["ex-shn", "rotate(0deg)", "rotate(44deg)"],
      ["ex-th-far", "rotate(0deg)", "rotate(-58deg)"],
      ["ex-sh-far", "rotate(0deg)", "rotate(44deg)"],
      ["ex-torso", "rotate(0deg)", "rotate(24deg)"],
    ],
  }),

  /* لانگز */
  lunge: () => ({
    el: (
      <g>
        {ground()}
        <g opacity={0.45}>
          <g style={an("ex-bth", 94, 102)}>
            {L(94, 102, 78, 132, 6.5)}
            <g style={an("ex-bsh", 78, 132)}>
              {L(78, 132, 60, 156, 6.5)}
              {L(60, 156, 68, 158, 5)}
            </g>
          </g>
        </g>
        {L(102, 102, 122, 128)}
        {L(122, 128, 124, 156)}
        {L(124, 156, 134, 156, 5)}
        <g style={an("ex-torso", 100, 102)}>
          {L(100, 102, 100, 58)}
          {Head(100, 45)}
          {J(100, 58)}
          {L(96, 58, 92, 55, 6.5, BODY, 0.45)}
          {L(104, 58, 108, 55, 6.5)}
          {barStub(100, 55)}
          {plate(84, 55, 7)}
          {plate(116, 55, 7)}
        </g>
        {J(100, 102)}
        {J(122, 128, 3.5)}
      </g>
    ),
    anims: [
      ["ex-torso", "rotate(4deg)", "rotate(12deg)"],
      ["ex-bth", "rotate(0deg)", "rotate(6deg)"],
      ["ex-bsh", "rotate(0deg)", "rotate(-6deg)"],
    ],
  }),

  /* ددلیفت */
  hinge: () => ({
    el: (
      <g>
        {ground()}
        <g style={an("ex-hip", 88, 100)}>
          <g opacity={0.45}>
            <g style={an("ex-th-far", 84, 100)}>
              {L(84, 100, 84, 134, 6.5)}
              <g style={an("ex-sh-far", 84, 134)}>
                {L(84, 134, 84, 156, 6.5)}
                {L(84, 156, 94, 156, 5)}
              </g>
            </g>
          </g>
          <g style={an("ex-th", 92, 100)}>
            {L(92, 100, 92, 134)}
            <g style={an("ex-shn", 92, 134)}>
              {L(92, 134, 92, 156)}
              {L(92, 156, 102, 156, 5)}
            </g>
          </g>
          <g style={an("ex-torso", 88, 100)}>
            {L(88, 100, 88, 58)}
            {Head(88, 46)}
            {J(88, 58)}
            <g style={an("ex-arm", 88, 58)}>
              {L(88, 58, 89, 84, 6.5, BODY, 0.45)}
              {L(90, 58, 91, 84, 6.5)}
              <g>
                {L(91, 84, 91, 106, 6.5)}
                {J(91, 106, 4)}
                {barStub(91, 112)}
                {plate(91, 112, 9)}
              </g>
            </g>
          </g>
          {J(88, 100)}
        </g>
      </g>
    ),
    anims: [
      ["ex-hip", "translate(0px, 0px)", "translate(12px, -8px)"],
      ["ex-torso", "rotate(72deg)", "rotate(0deg)"],
      ["ex-arm", "rotate(-72deg)", "rotate(0deg)"],
      ["ex-th", "rotate(-35deg)", "rotate(0deg)"],
      ["ex-shn", "rotate(35deg)", "rotate(0deg)"],
      ["ex-th-far", "rotate(-35deg)", "rotate(0deg)"],
      ["ex-sh-far", "rotate(35deg)", "rotate(0deg)"],
    ],
  }),

  /* پرس سینه */
  bench: () => ({
    el: (
      <g>
        {ground()}
        <rect x={54} y={102} width={66} height={9} rx={4} fill="var(--surface2)" stroke={LINE} />
        {L(58, 111, 58, 150, 3, DIM, 0.6)}
        {L(116, 111, 116, 150, 3, DIM, 0.6)}
        <g opacity={0.45}>
          {L(64, 96, 50, 112, 6.5)}
          {L(50, 112, 48, 150, 6.5)}
          {L(48, 150, 56, 152, 5)}
        </g>
        {L(66, 96, 54, 114)}
        {L(54, 114, 52, 152)}
        {L(52, 152, 60, 154, 5)}
        {L(64, 96, 108, 96)}
        {Head(120, 90)}
        {J(64, 96)}
        {J(108, 96)}
        <g opacity={0.45}>
          <g style={an("ex-ua", 106, 96)}>
            {L(106, 96, 110, 74, 6.5)}
            <g style={an("ex-ffa", 110, 74)}>
              {L(110, 74, 108, 54, 6.5)}
              {J(108, 52, 4)}
              {barStub(108, 50)}
              {plate(108, 50, 7.5)}
            </g>
          </g>
        </g>
        <g style={an("ex-ua", 108, 96)}>
          {L(108, 96, 112, 74)}
          <g style={an("ex-ffa", 112, 74)}>
            {L(112, 74, 110, 54)}
            {J(110, 52, 4)}
            {barStub(110, 50)}
            {plate(110, 50, 7.5)}
          </g>
          {J(112, 74, 3.5)}
        </g>
      </g>
    ),
    anims: [["ex-ua", "rotate(0deg)", "rotate(45deg)"], ["ex-ffa", "rotate(0deg)", "rotate(-75deg)"]],
  }),

  /* پروانه */
  fly: () => ({
    el: (
      <g>
        {ground()}
        <rect x={54} y={102} width={66} height={9} rx={4} fill="var(--surface2)" stroke={LINE} />
        {L(58, 111, 58, 150, 3, DIM, 0.6)}
        {L(116, 111, 116, 150, 3, DIM, 0.6)}
        <g opacity={0.45}>
          {L(64, 96, 50, 112, 6.5)}
          {L(50, 112, 48, 150, 6.5)}
          {L(48, 150, 56, 152, 5)}
        </g>
        {L(66, 96, 54, 114)}
        {L(54, 114, 52, 152)}
        {L(52, 152, 60, 154, 5)}
        {L(64, 96, 108, 96)}
        {Head(120, 90)}
        {J(64, 96)}
        {J(108, 96)}
        <g opacity={0.45} style={an("ex-arm", 106, 96)}>
          {Pth("M 106 96 L 110 60", 6.5)}
          {J(110, 58, 3.5)}
          {dumbbell(110, 56)}
        </g>
        <g style={an("ex-arm", 108, 96)}>
          {Pth("M 108 96 L 112 60", 6.5)}
          {J(112, 58, 3.5)}
          {dumbbell(112, 56)}
        </g>
      </g>
    ),
    anims: [["ex-arm", "rotate(-6deg) scaleY(1)", "rotate(-64deg) scaleY(0.62)"]],
  }),

  /* شنا */
  pushup: () => ({
    el: (
      <g>
        {ground()}
        <g style={an("ex-body", 90, 110)}>
          <g opacity={0.45}>
            {L(88, 112, 62, 128, 6.5)}
            {L(62, 128, 50, 144, 6.5)}
            {L(50, 144, 58, 148, 5)}
          </g>
          {L(90, 114, 64, 130)}
          {L(64, 130, 52, 146)}
          {L(52, 146, 60, 150, 5)}
          {L(90, 114, 126, 96)}
          {Head(136, 88)}
          {J(90, 114)}
          {J(126, 96)}
          <g opacity={0.45} style={an("ex-arm", 124, 96)}>
            {L(124, 96, 128, 146, 6.5)}
            {J(128, 150, 3.5)}
          </g>
          <g style={an("ex-arm", 126, 96)}>
            {L(126, 96, 130, 146)}
            {J(130, 150, 3.5)}
          </g>
        </g>
      </g>
    ),
    anims: [["ex-body", "translateY(0px)", "translateY(16px)"], ["ex-arm", "scaleY(1)", "scaleY(0.6)"]],
  }),

  /* دیپ */
  dip: () => ({
    el: (
      <g>
        {ground()}
        {L(78, 58, 78, 158, 3, DIM, 0.6)}
        {L(130, 58, 130, 158, 3, DIM, 0.6)}
        {L(70, 58, 138, 58, 4, DIM, 0.9)}
        <g style={an("ex-body", 100, 90)}>
          {L(100, 116, 100, 80)}
          {Head(104, 68)}
          {L(100, 116, 86, 126)}
          {L(86, 126, 82, 144)}
          {L(82, 144, 90, 148, 5)}
          {J(100, 116)}
        </g>
        <g style={an("ex-arm", 100, 58)}>
          {L(100, 80, 100, 58, 6.5)}
          {J(100, 58, 4, BRAND)}
        </g>
        {J(100, 80, 3.5)}
      </g>
    ),
    anims: [["ex-body", "translate(0px, 0px)", "translate(-9px, -4px)"], ["ex-arm", "rotate(0deg)", "rotate(23deg)"]],
  }),

  /* بارفیکس */
  pullup: () => ({
    el: (
      <g>
        {ground()}
        {L(74, 20, 74, 158, 3, DIM, 0.6)}
        {L(126, 20, 126, 158, 3, DIM, 0.6)}
        {L(66, 20, 134, 20, 4, DIM)}
        <g style={an("ex-body", 100, 60, 2.2)}>
          {L(100, 82, 100, 52)}
          {Head(106, 42)}
          {L(100, 82, 88, 92)}
          {L(88, 92, 86, 110)}
          {L(86, 110, 94, 114, 5)}
          {J(100, 82)}
        </g>
        <g style={an("ex-arm", 100, 22, 2.2)}>
          {L(100, 52, 100, 24, 6.5, BODY, 0.45)}
          {L(102, 52, 102, 24, 6.5)}
          {J(100, 22, 4, BRAND)}
          {J(102, 22, 4, BRAND)}
        </g>
      </g>
    ),
    anims: [["ex-body", "translateY(0px)", "translateY(-16px)"], ["ex-arm", "scaleY(1)", "scaleY(0.52)"]],
  }),

  /* بالا آوردن پا آویزان */
  hangraise: () => ({
    el: (
      <g>
        {ground()}
        {L(74, 20, 74, 158, 3, DIM, 0.6)}
        {L(126, 20, 126, 158, 3, DIM, 0.6)}
        {L(66, 20, 134, 20, 4, DIM)}
        <g style={an("ex-body", 100, 60, 2.4)}>
          {L(100, 82, 100, 52)}
          {Head(106, 42)}
          <g style={an("ex-legs", 100, 82)}>
            {L(100, 82, 100, 116)}
            {L(100, 116, 100, 148)}
            {L(100, 148, 108, 148, 5)}
            {J(100, 116, 3.5)}
          </g>
          {J(100, 82)}
        </g>
        {L(100, 52, 100, 24, 6.5, BODY, 0.45)}
        {L(102, 52, 102, 24, 6.5)}
        {J(100, 22, 4, BRAND)}
        {J(102, 22, 4, BRAND)}
      </g>
    ),
    anims: [["ex-body", "translateY(0px)", "translateY(-4px)"], ["ex-legs", "rotate(6deg)", "rotate(-80deg)"]],
  }),

  /* لت سیم‌کش */
  pulldown: () => ({
    el: (
      <g>
        {ground()}
        {L(152, 18, 152, 158, 3, DIM, 0.6)}
        <circle cx={146} cy={18} r={4} fill={DIM} />
        <rect x={88} y={116} width={26} height={7} rx={3} fill="var(--surface2)" stroke={LINE} />
        <g opacity={0.45}>
          {L(100, 112, 124, 116, 6.5)}
          {L(124, 116, 126, 142, 6.5)}
          {L(126, 142, 136, 142, 5)}
        </g>
        {L(102, 112, 128, 118)}
        {L(128, 118, 130, 144)}
        {L(130, 144, 140, 144, 5)}
        {L(102, 112, 104, 74)}
        {Head(108, 62)}
        {J(102, 112)}
        {J(104, 74)}
        <g opacity={0.45}>
          <g style={an("ex-ua", 101, 74)}>
            {L(101, 74, 103, 54, 6.5)}
            <g style={an("ex-ffa", 103, 54)}>
              {L(103, 54, 104, 36, 6.5)}
              {J(104, 34, 4, BRAND)}
              {L(84, 32, 124, 32, 3.5, BRAND)}
            </g>
          </g>
        </g>
        <g style={an("ex-ua", 104, 74)}>
          {L(104, 74, 107, 54)}
          <g style={an("ex-ffa", 107, 54)}>
            {L(107, 54, 108, 36)}
            {J(108, 34, 4, BRAND)}
            {L(88, 32, 128, 32, 3.5, BRAND)}
            {L(128, 32, 140, 24, 2, INFO, 0.7)}
          </g>
          {J(107, 54, 3.5)}
        </g>
      </g>
    ),
    anims: [["ex-ua", "rotate(0deg)", "rotate(-38deg)"], ["ex-ffa", "rotate(0deg)", "rotate(-35deg)"]],
  }),

  /* زیربغل قایقی */
  seatedrow: () => ({
    el: (
      <g>
        {ground()}
        {L(34, 44, 34, 158, 3, DIM, 0.6)}
        <circle cx={34} cy={44} r={4} fill={DIM} />
        {L(34, 46, 80, 84, 2, INFO, 0.6)}
        <rect x={88} y={116} width={28} height={7} rx={3} fill="var(--surface2)" stroke={LINE} />
        <g opacity={0.45}>
          {L(106, 114, 82, 118, 6.5)}
          {L(82, 118, 80, 144, 6.5)}
          {L(80, 144, 70, 144, 5)}
        </g>
        {L(108, 114, 84, 120)}
        {L(84, 120, 82, 146)}
        {L(82, 146, 72, 146, 5)}
        <g style={an("ex-torso", 108, 114)}>
          {L(108, 114, 110, 76)}
          {Head(112, 64)}
          {J(110, 76)}
          <g style={an("ex-arm", 110, 76)}>
            {Pth("M 110 76 L 98 82 L 86 84", 6.5, BODY, 0.45)}
            {Pth("M 112 76 L 100 82 L 88 85", 6.5)}
            {J(86, 85, 4, BRAND)}
            {L(78, 82, 94, 88, 3.5, BRAND)}
          </g>
        </g>
        {J(108, 114)}
      </g>
    ),
    anims: [["ex-torso", "rotate(16deg)", "rotate(2deg)"], ["ex-arm", "rotate(0deg)", "rotate(-28deg)"]],
  }),

  /* زیربغل خم */
  row: () => ({
    el: (
      <g>
        {ground()}
        <g style={an("ex-lean", 100, 92)}>
          <g opacity={0.45}>
            {L(94, 92, 94, 126, 6.5)}
            {L(94, 126, 94, 156, 6.5)}
            {L(94, 156, 104, 156, 5)}
          </g>
          {L(100, 92, 100, 126)}
          {L(100, 126, 100, 156)}
          {L(100, 156, 110, 156, 5)}
          <g style={an("ex-torso", 100, 92)}>
            {L(100, 92, 100, 50)}
            {Head(100, 37)}
            {J(100, 50)}
            <g style={an("ex-arm", 100, 50)}>
              {L(100, 50, 101, 78, 6.5, BODY, 0.45)}
              {L(102, 50, 103, 78, 6.5)}
              {J(103, 80, 4)}
              {barStub(103, 82)}
              {plate(103, 82, 8)}
            </g>
          </g>
          {J(100, 92)}
        </g>
      </g>
    ),
    anims: [
      ["ex-lean", "translateX(0px)", "translateX(-12px)"],
      ["ex-torso", "rotate(58deg)", "rotate(52deg)"],
      ["ex-arm", "rotate(0deg)", "rotate(-42deg)"],
    ],
  }),

  /* جلو پا دستگاه */
  legext: () => ({
    el: (
      <g>
        {ground()}
        {L(168, 60, 168, 158, 4, DIM, 0.6)}
        {L(76, 112, 70, 76, 6, DIM, 0.6)}
        <rect x={78} y={110} width={30} height={9} rx={4} fill="var(--surface2)" stroke={LINE} />
        <g opacity={0.45}>
          {L(92, 108, 126, 106, 6.5)}
          {L(88, 76, 74, 84, 6.5)}
        </g>
        {L(94, 108, 128, 106)}
        {L(92, 108, 88, 72)}
        {Head(86, 60)}
        {L(88, 78, 74, 86, 6.5)}
        {J(94, 108)}
        {J(88, 72)}
        <g style={an("ex-shin", 128, 106, 2.4)}>
          {L(128, 106, 128, 134)}
          {L(128, 134, 138, 134, 5)}
          {L(122, 118, 134, 118, 5, BRAND)}
          {J(128, 106, 3.5)}
        </g>
      </g>
    ),
    anims: [["ex-shin", "rotate(0deg)", "rotate(-80deg)"]],
  }),

  /* پشت پا دستگاه */
  legcurl: () => ({
    el: (
      <g>
        {ground()}
        <rect x={36} y={100} width={84} height={8} rx={4} fill="var(--surface2)" stroke={LINE} />
        {L(42, 108, 42, 150, 3, DIM, 0.6)}
        {L(114, 108, 114, 150, 3, DIM, 0.6)}
        <g opacity={0.45}>
          {L(104, 96, 60, 96, 6.5)}
          {L(60, 96, 56, 110, 6.5)}
        </g>
        {L(106, 96, 62, 96)}
        {Head(50, 90)}
        {L(62, 96, 58, 112, 6.5)}
        {J(106, 96)}
        <g opacity={0.45}>{L(104, 96, 132, 98, 6.5)}</g>
        {L(106, 96, 134, 98)}
        {J(134, 98, 3.5)}
        <g style={an("ex-shin", 134, 98, 2.4)}>
          {L(134, 98, 134, 128)}
          {L(134, 128, 142, 128, 5)}
          {L(128, 110, 140, 110, 5, BRAND)}
        </g>
      </g>
    ),
    anims: [["ex-shin", "rotate(0deg)", "rotate(-88deg)"]],
  }),

  /* پرس پا */
  legpress: () => ({
    el: (
      <g>
        {ground()}
        {L(64, 130, 152, 56, 2.5, DIM, 0.5)}
        {L(72, 138, 160, 64, 2.5, DIM, 0.5)}
        <g opacity={0.45}>{L(66, 128, 106, 90, 9, DIM, 0.4)}</g>
        {L(70, 132, 110, 94, 9, DIM, 0.4)}
        {L(72, 122, 102, 94)}
        {Head(110, 86)}
        {J(72, 122)}
        <g opacity={0.45}>
          <g style={an("ex-leg", 72, 122)}>
            {Pth("M 72 122 L 94 110 L 108 98", 6.5)}
            <g transform="rotate(-40 114 92)">
              <rect x={104} y={88} width={26} height={7} rx={3} fill={BRAND} opacity={0.8} />
            </g>
          </g>
        </g>
        <g style={an("ex-leg", 74, 124)}>
          {Pth("M 74 124 L 96 112 L 110 100", 7)}
          <g transform="rotate(-40 116 94)">
            <rect x={106} y={90} width={26} height={7} rx={3} fill={BRAND} opacity={0.9} />
          </g>
        </g>
      </g>
    ),
    anims: [["ex-leg", "translate(0px, 0px)", "translate(9px, -7px)"]],
  }),

  /* هیپ تراست */
  hipthrust: () => ({
    el: (
      <g>
        {ground()}
        <rect x={120} y={108} width={44} height={9} rx={4} fill="var(--surface2)" stroke={LINE} />
        {L(126, 117, 126, 150, 3, DIM, 0.6)}
        {L(158, 117, 158, 150, 3, DIM, 0.6)}
        <g opacity={0.45}>
          {L(86, 118, 114, 104, 6.5)}
          {L(114, 104, 122, 150, 6.5)}
          {L(122, 150, 132, 152, 5)}
        </g>
        {L(88, 120, 116, 106)}
        {L(116, 106, 124, 152)}
        {L(124, 152, 134, 154, 5)}
        {J(116, 106, 3.5)}
        <g style={an("ex-torso", 126, 106, 2.2)}>
          {L(126, 106, 86, 118)}
          {Head(136, 102)}
          {Pth("M 126 106 L 112 114 L 122 118", 6.5)}
          {J(126, 106)}
          {plate(84, 118, 8)}
          {plate(96, 121, 8)}
        </g>
      </g>
    ),
    anims: [["ex-torso", "rotate(0deg)", "rotate(13deg)"]],
  }),

  /* پلانک */
  plank: () => ({
    el: (
      <g>
        {ground()}
        <g style={an("ex-body", 100, 110, 3.6)}>
          <g opacity={0.45}>
            {L(88, 114, 62, 128, 6.5)}
            {L(62, 128, 50, 146, 6.5)}
            {L(50, 146, 60, 148, 5)}
          </g>
          {L(90, 116, 64, 130)}
          {L(64, 130, 52, 148)}
          {L(52, 148, 62, 150, 5)}
          {L(88, 114, 128, 100)}
          {Head(138, 94)}
          {J(88, 114)}
          {J(128, 100)}
          {L(128, 100, 124, 132)}
          {L(124, 132, 100, 136, 6.5)}
          {J(124, 132, 3.5)}
        </g>
      </g>
    ),
    anims: [["ex-body", "translateY(0px)", "translateY(2.5px)"]],
  }),

  /* کرانچ */
  crunch: () => ({
    el: (
      <g>
        {ground()}
        <g opacity={0.45}>
          {L(86, 146, 114, 132, 6.5)}
          {L(114, 132, 120, 152, 6.5)}
          {L(120, 152, 130, 152, 5)}
        </g>
        {L(88, 146, 116, 132)}
        {L(116, 132, 122, 152)}
        {L(122, 152, 132, 152, 5)}
        {J(116, 132, 3.5)}
        <g style={an("ex-torso", 86, 146, 2.2)}>
          {L(86, 146, 126, 144)}
          {Head(136, 138)}
          {Pth("M 126 144 L 134 132 L 128 124", 6.5)}
          {J(86, 146)}
        </g>
      </g>
    ),
    anims: [["ex-torso", "rotate(0deg)", "rotate(-15deg)"]],
  }),

  /* بالا آوردن پا خوابیده */
  legraise: () => ({
    el: (
      <g>
        {ground()}
        <g opacity={0.45}>{L(86, 146, 126, 144, 6.5)}</g>
        {L(88, 146, 126, 144)}
        {Head(136, 138)}
        {L(126, 144, 136, 152, 6.5)}
        {J(88, 146)}
        <g opacity={0.45}>
          <g style={an("ex-legs", 86, 146, 2.4)}>
            {Pth("M 86 146 L 62 147 L 38 149", 6.5)}
          </g>
        </g>
        <g style={an("ex-legs", 88, 146, 2.4)}>
          {Pth("M 88 146 L 64 147 L 40 149", 7)}
          {J(40, 149, 3.5)}
        </g>
      </g>
    ),
    anims: [["ex-legs", "rotate(0deg)", "rotate(76deg)"]],
  }),
};

/* ===== نگاشت حرکت به الگوی انیمیشن ===== */
const EN_RULES: [RegExp, Pattern][] = [
  [/rear delt/i, "raise"],
  [/overhead press|shoulder press|goblet press/i, "ohp"],
  [/crossover|fly/i, "fly"],
  [/pull-?up|chin-?up/i, "pullup"],
  [/hanging leg raise/i, "hangraise"],
  [/lying leg raise|leg raise/i, "legraise"],
  [/pulldown/i, "pulldown"],
  [/seated cable row|face pull/i, "seatedrow"],
  [/lunge|bulgarian/i, "lunge"],
  [/hip thrust|glute bridge/i, "hipthrust"],
  [/leg press/i, "legpress"],
  [/leg extension|adductor/i, "legext"],
  [/leg curl/i, "legcurl"],
  [/calf|farmer/i, "calf"],
  [/plank|ab wheel|rollout/i, "plank"],
  [/crunch|russian twist/i, "crunch"],
  [/deadlift|good morning|swing/i, "hinge"],
  [/lateral raise|front raise|pull-?apart/i, "raise"],
  [/curl/i, "curl"],
  [/pushdown|kickback/i, "pushdown"],
  [/shrug/i, "shrug"],
  [/row|upright/i, "row"],
  [/squat/i, "squat"],
  [/dip/i, "dip"],
  [/press|skull/i, "bench"],
  [/push-?up/i, "pushup"],
];

const MUSCLE_FALLBACK: Record<string, Pattern> = {
  chest: "pushup", lats: "row", traps: "shrug", shoulders: "raise", biceps: "curl",
  triceps: "pushdown", forearms: "curl", abs: "crunch", obliques: "crunch",
  lowerBack: "hinge", glutes: "hipthrust", quads: "squat", hamstrings: "hinge",
  calves: "calf", adductors: "legext", neck: "shrug",
};

export function patternFor(ex: Exercise): Pattern {
  for (const [re, p] of EN_RULES) if (re.test(ex.nameEn)) return p;
  return MUSCLE_FALLBACK[ex.primary] ?? "pushup";
}

/* ===== استایل کلیدفریم‌ها (یک‌بار برای همه نمونه‌ها) ===== */
const ALL_KEYFRAMES = (() => {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const make of Object.values(FIGS)) {
    for (const [n, from, to] of make().anims) {
      if (seen.has(n)) continue;
      seen.add(n);
      parts.push(`@keyframes ${n}{from{transform:${from}}to{transform:${to}}}`);
    }
  }
  return parts.join("");
})();

/* ===== کامپوننت اصلی ===== */
export function ExerciseAnimation({
  exercise,
  className = "",
}: {
  exercise: Exercise;
  className?: string;
}) {
  const pattern = patternFor(exercise);
  const fig = FIGS[pattern]();
  const d = 2.3 + ((exercise.id.length * 7) % 5) * 0.16;
  return (
    <svg
      viewBox="0 0 200 170"
      className={className}
      role="img"
      aria-label={`انیمیشن آموزش ${exercise.name}`}
      style={{ "--d": `${d}s` } as CSSProperties}
    >
      <style>{`${ALL_KEYFRAMES}
@media (prefers-reduced-motion: reduce){[style*="animation"]{animation:none !important}}`}</style>
      {fig.el}
    </svg>
  );
}
