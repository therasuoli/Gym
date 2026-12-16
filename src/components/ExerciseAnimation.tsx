/* انیمیشن تصویری حرکات — فیگورهای SVG با کینماتیک صحیح مفاصل (IK دو‌مفصلی)
   اصول صحت: نقاط تماس (کف پا روی زمین، دست روی میله/دستگیره) ثابت می‌مانند،
   مسیر میله عمودی است، چرخش زنجیره‌ای ران/ساق و بازو/ساعد با حل هندسی محاسبه می‌شود. */
"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play, Timer } from "lucide-react";
import type { Exercise } from "@/lib/types";

export type Pattern =
  | "bench" | "fly" | "pushup" | "dip" | "pullup" | "hangraise" | "pulldown"
  | "seatedrow" | "row" | "raise" | "ohp" | "curl" | "pushdown" | "shrug"
  | "squat" | "lunge" | "hinge" | "legpress" | "legext" | "legcurl"
  | "calf" | "hipthrust" | "plank" | "crunch" | "legraise";

/* ===== هندسه ===== */
type P = { x: number; y: number };
const pt = (x: number, y: number): P => ({ x, y });
const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: P, b: P): P => ({ x: a.x + b.x, y: a.y + b.y });
const len = (a: P) => Math.hypot(a.x, a.y);
const ang = (a: P) => (Math.atan2(a.y, a.x) * 180) / Math.PI; /* قرارداد SVG (y به پایین) */
const rotP = (a: P, d: number): P => {
  const r = (d * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
};
const deg = (d: number) => Math.round(d * 10) / 10;
const rot = (d: number) => `rotate(${deg(d)}deg)`;
const tr = (dx: number, dy: number) => `translate(${deg(dx)}px,${deg(dy)}px)`;

/* حل IK دو‌مفصلی: مفصلی که |پایه→مفصل|=L1 و |مفصل→انتها|=L2 را برآورده کند.
   pick جهت جواب را نسبت به خط پایه→انتها انتخاب می‌کند. */
function ik2(b: P, t: P, L1: number, L2: number, pick: "fwd" | "bwd" | "up" | "down"): P {
  const d = sub(t, b);
  const dl = Math.max(0.001, len(d));
  const cl = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, dl));
  const u = { x: d.x / dl, y: d.y / dl };
  const w = (L1 * L1 + cl * cl - L2 * L2) / (2 * cl);
  const h = Math.sqrt(Math.max(0, L1 * L1 - w * w));
  const p1 = { x: b.x + u.x * w - u.y * h, y: b.y + u.y * w + u.x * h };
  const p2 = { x: b.x + u.x * w + u.y * h, y: b.y + u.y * w - u.x * h };
  const key: Record<string, (a: P) => number> = {
    fwd: (a) => a.x, bwd: (a) => -a.x, up: (a) => -a.y, down: (a) => a.y,
  };
  return key[pick](p1) > key[pick](p2) ? p1 : p2;
}

/* زنجیره دو‌بخشی (ران/ساق یا بازو/ساعد): وضعیت رسم (b0,j0,e0) → وضعیت هدف (b1,j1,e1).
   بازه با «انتقالِ گروه والد» جابه‌جا می‌شود؛ خروجی: [چرخش بخش اول حول پایه، چرخش بخش دوم حول مفصل]. */
function chain3(b0: P, j0: P, e0: P, b1: P, j1: P, e1: P): [number, number] {
  const wrap180 = (d: number) => ((d + 540) % 360) - 180; /* کوتاه‌ترین مسیر چرخش */
  const r1 = wrap180(ang(sub(j1, b1)) - ang(sub(j0, b0)));
  const eMid = add(b1, rotP(sub(e0, b0), r1));
  const jMid = add(b1, rotP(sub(j0, b0), r1));
  const r2 = wrap180(ang(sub(e1, j1)) - ang(sub(eMid, jMid)));
  return [r1, r2];
}

/* ===== رنگ و ابزار رسم ===== */
const BODY = "var(--fg)";
const DIM = "var(--muted)";
const BRAND = "var(--brand)";
const LINE = "var(--line)";

const an = (n: string, ox: number, oy: number): CSSProperties => ({
  transformBox: "view-box",
  transformOrigin: `${ox}px ${oy}px`,
  animation: `${n} var(--d, 2.6s) ease-in-out infinite alternate`,
  animationPlayState: "var(--ps, running)",
});

const L = (x1: number, y1: number, x2: number, y2: number, w = 7, c = BODY, o = 1) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />
);
const Pth = (d: string, w = 7, c = BODY, o = 1) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const J = (x: number, y: number, r = 4, c = BODY, o = 1) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} />;
const Head = (x: number, y: number, r = 8.5) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={BODY} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="var(--surface)" strokeWidth={2} />
  </g>
);
const ground = () => L(22, 158, 178, 158, 2.5, LINE);
/* کف پا ثابت روی زمین (پاشنه تا پنجه) */
const footAt = (x: number, o = 1) => (
  <path d={`M ${x - 9} 157 L ${x + 15} 157`} stroke={BODY} strokeWidth={5} strokeLinecap="round" opacity={o} />
);
/* تنه: تخته پهن */
const torsoSeg = (x1: number, y1: number, x2: number, y2: number, w = 13) => L(x1, y1, x2, y2, w, BODY);

/* ===== تجهیزات ===== */
const plate = (x: number, y: number, r = 8) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={BRAND} />
    <circle cx={x} cy={y} r={r * 0.45} fill="var(--surface2)" stroke={DIM} strokeWidth={1.2} />
  </g>
);
const barStub = (x: number, y: number, w = 26) => L(x - w / 2, y, x + w / 2, y, 3.5, DIM);
const dumbbell = (x: number, y: number, vertical = false) =>
  vertical ? (
    <g>
      {L(x, y - 11, x, y + 11, 4, BRAND)}
      {L(x - 3.5, y - 11, x - 3.5, y + 11, 7, BRAND)}
      {L(x + 3.5, y - 11, x + 3.5, y + 11, 7, BRAND)}
    </g>
  ) : (
    <g>
      {L(x - 11, y, x + 11, y, 4, BRAND)}
      {L(x - 11, y - 3.5, x - 11, y + 3.5, 7, BRAND)}
      {L(x + 11, y - 3.5, x + 11, y + 3.5, 7, BRAND)}
    </g>
  );
/* نیمکت با پایه */
const bench = (x1: number, x2: number, y = 102) => (
  <g>
    <rect x={x1} y={y} width={x2 - x1} height={8} rx={4} fill="var(--surface2)" stroke={LINE} />
    {L(x1 + 5, y + 8, x1 + 5, 150, 3, DIM, 0.6)}
    {L(x2 - 5, y + 8, x2 - 5, 150, 3, DIM, 0.6)}
  </g>
);
/* میله افقی روی دو پست (بارفیکس/دیپ) */
const posts = (x1: number, x2: number, top: number, y2 = 158) => (
  <g>
    {L(x1, top, x1, y2, 3, DIM, 0.6)}
    {L(x2, top, x2, y2, 3, DIM, 0.6)}
    {L(x1 - 8, top, x2 + 8, top, 4, DIM)}
  </g>
);
/* برج سیم‌کش: [پشت] + [روی جلو برای پوشاندن انتهای سیم] */
const towerBack = (x: number, y2 = 158) => (
  <g>
    <rect x={x - 5} y={20} width={10} height={y2 - 20} rx={4} fill="var(--surface2)" stroke={LINE} />
    <circle cx={x} cy={20} r={4.5} fill={DIM} />
  </g>
);
const towerFront = (x: number, y2 = 158) => (
  <rect x={x - 6} y={26} width={12} height={y2 - 26} rx={5} fill="var(--surface2)" stroke={LINE} />
);

type Anim = [name: string, to: string];
type Fig = { el: ReactNode; anims: Anim[] };

/* ===== فیگورها ===== */
const FIGS: Record<Pattern, () => Fig> = {
  /* ---------- اسکوات: پاها ثابت، زانو روی پنجه، تنه با شیب ۳۰ درجه ---------- */
  squat: () => {
    const H0 = pt(106, 92), K0 = pt(106, 126), A = pt(106, 156), S0 = pt(106, 52);
    const H1 = pt(95, 108); /* لگن عقب و پایین */
    const K1 = ik2(H1, A, 34, 30, "fwd"); /* زانو جلو */
    const S1 = add(H1, pt(21.2, -33.9)); /* تنه ۳۲ درجه رو به جلو */
    const [r1, r2] = chain3(H0, K0, A, H1, K1, A);
    const rT = ang(sub(S1, H1)) - ang(sub(S0, H0));
    const leg = (ox: number, o = 1) => (
      <g opacity={o}>
        <g style={an("sq-th", ox, 92)}>
          {L(ox, 92, ox, 126, 7, BODY, o)}
          <g style={an("sq-sh", ox, 126)}>
            {L(ox, 126, ox, 156, 6.5, BODY, o)}
            {J(ox, 126, 4, BODY, o)}
          </g>
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          <g style={an("sq-hip", 106, 92)}>
            {leg(101, 0.4)}
            {leg(106)}
            <g style={an("sq-to", 106, 92)}>
              {torsoSeg(106, 92, 106, 52)}
              {Head(111, 40)}
              {/* بار روی کاسه‌های شانه — میله و دیسک‌ها */}
              {barStub(106, 48, 40)}
              {L(106, 48, 86, 48, 4, DIM)}
              {L(106, 48, 126, 48, 4, DIM)}
              {plate(86, 48, 7.5)}
              {plate(126, 48, 7.5)}
              {/* دست‌ها روی میله */}
              {L(106, 52, 96, 66, 6.5)}
              {L(96, 66, 112, 50, 6.5)}
              {J(96, 66, 3.5)}
              {J(112, 50, 3.5)}
            </g>
            {J(106, 92)}
          </g>
        </g>
      ),
      anims: [["sq-hip", tr(H1.x - H0.x, H1.y - H0.y)], ["sq-th", rot(r1)], ["sq-sh", rot(r2)], ["sq-to", rot(rT)]],
    };
  },

  /* ---------- لانژ: زانوی جلو ۹۰ درجه، زانوی عقب نزدیک زمین، پاشنه عقب بالا ---------- */
  lunge: () => {
    const H0 = pt(102, 92), FA = pt(122, 152), BA = pt(83, 154), S0 = pt(102, 52);
    const KF0 = ik2(H0, FA, 34, 30, "fwd");
    const KB0 = ik2(H0, BA, 34, 30, "bwd");
    const H1 = pt(102, 110); /* لگن مستقیم پایین */
    const KF1 = ik2(H1, FA, 34, 30, "fwd");
    const BA1 = pt(85.5, 151); /* مچ پای عقب با چرخش پاشنه */
    const KB1 = ik2(H1, BA1, 34, 30, "down");
    const [rf1, rf2] = chain3(H0, KF0, FA, H1, KF1, FA);
    const [rb1, rb2] = chain3(H0, KB0, BA, H1, KB1, BA1);
    return {
      el: (
        <g>
          {ground()}
          {/* پای جلو ثابت */}
          {footAt(122)}
          {/* پای عقب: دوران حول پنجه (پاشنه بالا) */}
          <g opacity={0.4}>
            <path d="M 74 157 L 88 157" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
          </g>
          <g style={an("lg-bf", 88, 157)}>
            <path d="M 74 157 L 88 157" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
            {J(83, 154, 4)}
          </g>
          {/* پاها: ران/ساق چرخشی (پای دور کم‌رنگ) */}
          <g style={an("lg-hip", 102, 92)}>
            <g opacity={0.4}>
              <g style={an("lg-bth", 102, 92)}>
                {L(102, 92, KB0.x - 5, KB0.y, 6.5, BODY, 1)}
                <g style={an("lg-bsh", KB0.x - 5, KB0.y)}>
                  {L(KB0.x - 5, KB0.y, BA.x - 4, BA.y, 6, BODY, 1)}
                  {J(KB0.x - 5, KB0.y, 4, BODY, 1)}
                </g>
              </g>
            </g>
            <g style={an("lg-bth", 102, 92)}>
              {L(102, 92, KB0.x, KB0.y, 7)}
              <g style={an("lg-bsh", KB0.x, KB0.y)}>
                {L(KB0.x, KB0.y, BA.x, BA.y, 6.5)}
                {J(KB0.x, KB0.y, 4)}
              </g>
            </g>
            <g opacity={0.4}>
              <g style={an("lg-fth", 102, 92)}>
                {L(102, 92, KF0.x - 5, KF0.y, 6.5, BODY, 1)}
                <g style={an("lg-fsh", KF0.x - 5, KF0.y)}>
                  {L(KF0.x - 5, KF0.y, FA.x - 4, FA.y, 6, BODY, 1)}
                  {J(KF0.x - 5, KF0.y, 4, BODY, 1)}
                </g>
              </g>
            </g>
            <g style={an("lg-fth", 102, 92)}>
              {L(102, 92, KF0.x, KF0.y, 7)}
              <g style={an("lg-fsh", KF0.x, KF0.y)}>
                {L(KF0.x, KF0.y, FA.x, FA.y, 6.5)}
                {J(KF0.x, KF0.y, 4)}
              </g>
            </g>
            {/* تنه عمودی + دست‌ها با دمبل آویزان */}
            {torsoSeg(102, 92, 102, 52)}
            {Head(107, 40)}
            {L(102, 52, 103, 72, 6.5)}
            {L(103, 72, 104, 92, 6.5)}
            {dumbbell(104, 96, true)}
            {J(103, 72, 3.5)}
            {J(102, 92)}
          </g>
        </g>
      ),
      anims: [
        ["lg-hip", tr(0, H1.y - H0.y)],
        ["lg-fth", rot(rf1)], ["lg-fsh", rot(rf2)],
        ["lg-bth", rot(rb1)], ["lg-bsh", rot(rb2)],
        ["lg-bf", rot(30)],
      ],
    };
  },

  /* ---------- ددلیفت: میله چسبیده به ساق، کمر صاف، مسیر عمودی میله ---------- */
  hinge: () => {
    const H0 = pt(106, 92), K0 = pt(106, 126), A = pt(106, 156), S0 = pt(106, 52);
    const E0 = pt(108, 74), W0 = pt(110, 95); /* ایستگاه کامل: دست آویزان روی ران */
    const H1 = pt(98, 118); /* لگن عقب و پایین */
    const K1 = ik2(H1, A, 34, 30, "fwd");
    const S1 = pt(126.3, 89.7); /* تنه ۴۵ درجه، سر در امتداد کمر */
    const B1 = pt(114, 134); /* میله نزدیک ساق در راه‌اندازی */
    const E1 = ik2(S1, B1, 24, 22, "fwd");
    const [r1, r2] = chain3(H0, K0, A, H1, K1, A);
    const [a1, a2] = chain3(S0, E0, W0, S1, E1, B1);
    const rT = ang(sub(S1, H1)) - ang(sub(S0, H0));
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {/* پاها */}
          <g style={an("hg-hip", 106, 92)}>
            <g opacity={0.4}>
              <g style={an("hg-th", 101, 92)}>
                {L(101, 92, 101, 126, 6.5)}
                <g style={an("hg-sh", 101, 126)}>{L(101, 126, 101, 156, 6, BODY, 1)}</g>
              </g>
            </g>
            <g style={an("hg-th", 106, 92)}>
              {L(106, 92, 106, 126, 7)}
              <g style={an("hg-sh", 106, 126)}>
                {L(106, 126, 106, 156, 6.5)}
                {J(106, 126, 4)}
              </g>
            </g>
            {/* تنه ۴۵ درجه — سر در امتداد ستون فقرات */}
            <g style={an("hg-to", 106, 92)}>
              {torsoSeg(106, 92, 106, 52)}
              {Head(112, 38)}
              {J(106, 92)}
            </g>
          </g>
          {/* دست‌ها به میله (خواهر تنه تا شانه دقیقاً روی S1 بنشیند) */}
          <g style={an("hg-arm", 106, 52)}>
            {L(106, 52, 108, 74, 6.5, BODY, 0.45)}
            <g style={an("hg-fa", 108, 74)}>
              {L(108, 74, 110, 95, 6.5, BODY, 0.45)}
            </g>
          </g>
          <g style={an("hg-arm", 106, 52)}>
            {L(106, 52, 108, 74, 6.5)}
            <g style={an("hg-fa", 108, 74)}>
              {L(108, 74, 110, 95, 6.5)}
              {J(110, 95, 3.5)}
            </g>
          </g>
          {/* میله: مسیر عمودی، نزدیک ساق */}
          <g style={an("hg-bar", 110, 98)}>
            {barStub(110, 98, 30)}
            {plate(97, 98, 7)}
            {plate(123, 98, 7)}
          </g>
        </g>
      ),
      anims: [
        ["hg-hip", tr(H1.x - H0.x, H1.y - H0.y)],
        ["hg-th", rot(r1)], ["hg-sh", rot(r2)], ["hg-to", rot(rT)],
        ["hg-arm", `${tr(S1.x - S0.x, S1.y - S0.y)} ${rot(a1)}`], ["hg-fa", rot(a2)],
        ["hg-bar", tr(B1.x - 110, B1.y - 98)],
      ],
    };
  },

  /* ---------- پرس سینه: ساعد عمود در قفل، آرنج خارج از بدنه در پایین، مسیر میله عمودی ---------- */
  bench: () => {
    const S = pt(108, 96);
    const E0 = pt(108, 74), W0 = pt(108, 53); /* قفل: دست صاف رو به بالا */
    const E1 = pt(102, 119), W1 = pt(98, 98); /* پایین: آرنج پایین، میله روی سینه */
    const [a1, a2] = chain3(S, E0, W0, S, E1, W1);
    const supine = (o = 1) => (
      <g opacity={o}>
        {L(66, 98, 56, 128, 7, BODY, o)}
        {L(56, 128, 56, 156, 6.5, BODY, o)}
        {J(56, 128, 4, BODY, o)}
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {bench(54, 120)}
          {/* بدن خوابیده: پاها ثابت روی زمین، سر سمت راست */}
          {torsoSeg(66, 98, 108, 96)}
          {Head(120, 89)}
          {supine(0.4)}
          {footAt(56, 0.4)}
          {footAt(56)}
          <g opacity={0.4}>
            <g style={an("bc-ua", 108, 96)}>
              {L(108, 96, 108, 74, 6.5, BODY, 1)}
              <g style={an("bc-fa", 108, 74)}>
                {L(108, 74, 108, 53, 6.5, BODY, 1)}
                {J(108, 53, 3.5, BODY, 1)}
              </g>
            </g>
          </g>
          <g style={an("bc-ua", 108, 96)}>
            {L(108, 96, 108, 74, 6.5)}
            <g style={an("bc-fa", 108, 74)}>
              {L(108, 74, 108, 53, 6.5)}
              {J(108, 53, 3.5)}
            </g>
          </g>
          {/* میله: مسیر عمودی از بالای سینه تا قفل */}
          <g style={an("bc-bar", 108, 49)}>
            {barStub(108, 49, 26)}
            {plate(95, 49, 7)}
            {plate(121, 49, 7)}
          </g>
        </g>
      ),
      anims: [["bc-ua", rot(a1)], ["bc-fa", rot(a2)], ["bc-bar", tr(-10, 45)]],
    };
  },

  /* ---------- پروانه دمبل: قوس باز/بسته حول شانه، زاویه آرنج ثابت ---------- */
  fly: () => {
    const S = pt(108, 96);
    return {
      el: (
        <g>
          {ground()}
          {bench(54, 120)}
          {torsoSeg(66, 98, 108, 96)}
          {Head(120, 89)}
          {L(66, 98, 56, 128, 7, BODY, 0.4)}
          {L(56, 128, 56, 156, 6.5, BODY, 0.4)}
          {L(66, 98, 56, 128, 7)}
          {L(56, 128, 56, 156, 6.5)}
          {footAt(56)}
          <g opacity={0.4}>
            <g style={an("fl-arm", 108, 96)}>
              {L(108, 96, 130, 88, 6.5, BODY, 1)}
              {L(130, 88, 152, 91, 6.5, BODY, 1)}
              {dumbbell(152, 91)}
            </g>
          </g>
          <g style={an("fl-arm", 108, 96)}>
            {L(108, 96, 130, 88, 6.5)}
            {L(130, 88, 152, 91, 6.5)}
            {J(130, 88, 3.5)}
            {dumbbell(152, 91)}
          </g>
        </g>
      ),
      anims: [["fl-arm", rot(-90)]],
    };
  },

  /* ---------- پرس سرشانه: میله از چانه تا بالای سر (مسیر عمودی) ---------- */
  ohp: () => {
    const S = pt(106, 52);
    const E0 = pt(122, 70), W0 = pt(114, 50); /* وضعیت حرکت: آرنج جلو، میله روی چانه */
    const E1 = pt(106, 28), W1 = pt(106, 7); /* قفل بالا: دست صاف رو به بالا */
    const [a1, a2] = chain3(S, E0, W0, S, E1, W1);
    const arm = (o = 1) => (
      <g style={an("op-ua", 106, 52)} opacity={o}>
        {L(106, 52, 122, 70, 6.5, BODY, o)}
        <g style={an("op-fa", 122, 70)}>
          {L(122, 70, 114, 50, 6.5, BODY, o)}
          {J(114, 50, 3.5, BODY, o)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
          {L(101, 126, 101, 156, 6, BODY, 0.4)}
          {L(106, 92, 106, 126, 7)}
          {L(106, 126, 106, 156, 6.5)}
          {torsoSeg(106, 92, 106, 52)}
          {Head(111, 40)}
          {arm(0.4)}
          {arm()}
          {/* میله: مسیر عمودی از چانه تا قفل بالا */}
          <g style={an("op-bar", 106, 47)}>
            {barStub(106, 47, 30)}
            {plate(91, 47, 7)}
            {plate(121, 47, 7)}
          </g>
        </g>
      ),
      anims: [["op-ua", rot(a1)], ["op-fa", rot(a2)], ["op-bar", tr(0, -40)]],
    };
  },

  /* ---------- نشر: بازو از آویز (عمود پایین) تا افق — دوران حول شانه ---------- */
  raise: () => {
    const arm = (o = 1) => (
      <g style={an("ra-arm", 106, 52)} opacity={o}>
        {L(106, 52, 106, 74, 6.5, BODY, o)}
        {L(106, 74, 106, 95, 6.5, BODY, o)}
        {J(106, 74, 3.5, BODY, o)}
        {dumbbell(106, 98, true)}
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
          {L(101, 126, 101, 156, 6, BODY, 0.4)}
          {L(106, 92, 106, 126, 7)}
          {L(106, 126, 106, 156, 6.5)}
          {torsoSeg(106, 92, 106, 52)}
          {Head(111, 40)}
          {arm(0.4)}
          {arm()}
        </g>
      ),
      anims: [["ra-arm", rot(-90)]],
    };
  },

  /* ---------- جلوبازو: ساعد حول آرنج، بازو بالا ثابت (حرکت صحیح جلوبازو) ---------- */
  curl: () => {
    const far = (
      <g opacity={0.4}>
        {L(102, 52, 102, 76, 6.5, BODY, 1)}
        <g style={an("cu-fa", 102, 76)}>
          {L(102, 76, 102, 97, 6.5, BODY, 1)}
          {J(102, 97, 3.5, BODY, 1)}
          {dumbbell(102, 100, true)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
          {L(101, 126, 101, 156, 6, BODY, 0.4)}
          {L(106, 92, 106, 126, 7)}
          {L(106, 126, 106, 156, 6.5)}
          {torsoSeg(106, 92, 106, 52)}
          {Head(111, 40)}
          {far}
          {L(106, 52, 106, 76, 6.5)}
          <g style={an("cu-fa", 106, 76)}>
            {L(106, 76, 106, 97, 6.5)}
            {J(106, 97, 3.5)}
            {dumbbell(106, 100, true)}
          </g>
        </g>
      ),
      anims: [["cu-fa", rot(-120)]],
    };
  },

  /* ---------- پشت‌بازو سیم‌کش: بازو بالا ثابت، ساعد حول آرنج پایین می‌آید ---------- */
  pushdown: () => {
    const E = pt(112, 74);
    const fa = (o = 1) => (
      <g style={an("pd-fa", 112, 74)} opacity={o}>
        {L(112, 74, 134, 74, 6.5, BODY, o)}
        {L(134, 74, 152, 22, 2, "var(--info)", 0.55)}
        {J(134, 74, 3.5, BRAND, o)}
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {towerBack(152)}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
          {L(101, 126, 101, 156, 6, BODY, 0.4)}
          {L(106, 92, 106, 126, 7)}
          {L(106, 126, 106, 156, 6.5)}
          {torsoSeg(106, 92, 106, 52)}
          {Head(111, 40)}
          <g opacity={0.4}>
            {L(106, 52, 112, 74, 6.5, BODY, 1)}
            {fa(1)}
          </g>
          {L(106, 52, 112, 74, 6.5)}
          {fa()}
          {towerFront(152)}
        </g>
      ),
      anims: [["pd-fa", rot(90)]],
    };
  },

  /* ---------- شراگ: کاسه شانه بالا، میله مسیر عمودی کوتاه ---------- */
  shrug: () => {
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
          {L(101, 126, 101, 156, 6, BODY, 0.4)}
          {L(106, 92, 106, 126, 7)}
          {L(106, 126, 106, 156, 6.5)}
          {torsoSeg(106, 92, 106, 74)}
          <g style={an("sh-up", 106, 74)}>
            {torsoSeg(106, 74, 106, 52)}
            {Head(111, 40)}
            {L(106, 54, 106, 78, 6.5, BODY, 0.45)}
            {L(106, 54, 106, 78, 6.5)}
            {L(106, 78, 106, 100, 6.5)}
            {J(106, 102, 3.5)}
            {barStub(106, 104, 28)}
            {plate(92, 104, 7)}
            {plate(120, 104, 7)}
          </g>
        </g>
      ),
      anims: [["sh-up", tr(0, -5)]],
    };
  },

  /* ---------- ساق پا: پنجه ثابت، پاشنه بالا، بدن بالا می‌رود ---------- */
  calf: () => {
    return {
      el: (
        <g>
          {ground()}
          {/* پاها: پنجه‌ها ثابت روی زمین، حول پنجه می‌چرخند */}
          <g style={an("cf-ft", 117, 157)} opacity={0.4}>
            <path d="M 92 157 L 117 157" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
            {J(101, 156, 4, BODY, 1)}
          </g>
          <g style={an("cf-ft", 122, 157)}>
            <path d="M 97 157 L 122 157" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
            {J(106, 156, 4)}
          </g>
          {/* بدن بالا (لگن به بالا) */}
          <g style={an("cf-bd", 106, 126)}>
            {L(101, 92, 101, 126, 6.5, BODY, 0.4)}
            {L(101, 126, 101, 156, 6, BODY, 0.4)}
            {L(106, 92, 106, 126, 7)}
            {L(106, 126, 106, 156, 6.5)}
            {torsoSeg(106, 92, 106, 52)}
            {Head(111, 40)}
            {L(106, 52, 106, 78, 6.5, BODY, 0.45)}
            {L(106, 52, 106, 78, 6.5)}
            {L(106, 78, 106, 98, 6.5)}
            {dumbbell(106, 101, true)}
            <g opacity={0.4}>{dumbbell(101, 101, true)}</g>
          </g>
        </g>
      ),
      anims: [["cf-ft", rot(25)], ["cf-bd", tr(1, -7)]],
    };
  },

  /* ---------- شنا: بدن حول پنجه می‌چرخد، دست‌ها ثابت، آرنج خم می‌شود ---------- */
  pushup: () => {
    const T = pt(146, 157); /* پنجه ثابت */
    const S0 = pt(60, 114), E0 = pt(58, 137), W = pt(56, 156); /* دست روی زمین ثابت */
    const S1 = add(T, rotP(sub(S0, T), -20)); /* پایین: سینه نزدیک زمین */
    const E1 = ik2(S1, W, 23, 19, "fwd"); /* آرنج به سمت پاها */
    const [a1, a2] = chain3(S0, E0, W, S1, E1, W);
    const arm = (o = 1) => (
      <g style={an("pu-arm", 60, 114)} opacity={o}>
        {L(60, 114, 58, 137, 6.5, BODY, o)}
        <g style={an("pu-fa", 58, 137)}>
          {L(58, 137, 56, 156, 6.5, BODY, o)}
          {J(58, 137, 3.5, BODY, o)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          <g opacity={0.4}>{arm(1)}</g>
          {arm()}
          {J(56, 156, 4)}
          {/* بدن صاف از پاشنه تا سر — دوران حول پنجه */}
          <g style={an("pu-bd", 146, 157)}>
            {torsoSeg(60, 114, 102, 122)}
            {Pth("M 102 122 L 142 152 L 146 157", 7)}
            {Head(50, 106)}
            {L(60, 114, 50, 106, 6)}
            {J(102, 122, 4)}
          </g>
          {J(146, 157, 4)}
        </g>
      ),
      anims: [["pu-bd", rot(-20)], ["pu-arm", `${tr(S1.x - S0.x, S1.y - S0.y)} ${rot(a1)}`], ["pu-fa", rot(a2)]],
    };
  },

  /* ---------- دیپ: دست‌ها ثابت روی میله‌ها، آرنج عقب، بدن پایین ---------- */
  dip: () => {
    const W = pt(106, 106); /* دست ثابت روی میله (کمی جلوتر از تنه تا دیده شود) */
    const S0 = pt(106, 64), E0 = pt(106, 86);
    const S1 = pt(106, 78);
    const E1 = ik2(S1, W, 22, 20, "bwd");
    const [a1, a2] = chain3(S0, E0, W, S1, E1, W);
    const arm = (o = 1) => (
      <g style={an("dp-ua", 106, 64)} opacity={o}>
        {L(106, 64, 106, 86, 6.5, BODY, o)}
        <g style={an("dp-fa", 106, 86)}>
          {L(106, 86, 106, 106, 6.5, BODY, o)}
          {J(106, 106, 3.5, BODY, o)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {posts(76, 128, 106)}
          <g opacity={0.4}>{arm(1)}</g>
          {arm()}
          <g style={an("dp-bd", 102, 64)}>
            {torsoSeg(102, 64, 102, 102)}
            {Head(110, 52)}
            {/* پاها جمع و رها (در دیپ پاها از زمین جدا هستند) */}
            {L(102, 102, 92, 124, 7)}
            {L(92, 124, 100, 140, 6.5)}
            {J(92, 124, 4)}
            {J(100, 140, 3.5)}
          </g>
        </g>
      ),
      anims: [["dp-bd", tr(0, 14)], ["dp-ua", `${tr(0, 14)} ${rot(a1)}`], ["dp-fa", rot(a2)]],
    };
  },

  /* ---------- بارفیکس: دست‌ها ثابت روی میله، بدن بالا، آرنج خم ---------- */
  pullup: () => {
    const W = pt(102, 24); /* دست ثابت روی میله */
    const S0 = pt(102, 72), E0 = pt(102, 48);
    const S1 = pt(102, 46);
    const E1 = ik2(S1, W, 24, 22, "bwd");
    const [a1, a2] = chain3(S0, E0, W, S1, E1, W);
    const arm = (o = 1) => (
      <g style={an("pu2-ua", 102, 72)} opacity={o}>
        {L(102, 72, 102, 48, 6.5, BODY, o)}
        <g style={an("pu2-fa", 102, 48)}>
          {L(102, 48, 102, 24, 6.5, BODY, o)}
          {J(102, 24, 3.5, BODY, o)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {posts(74, 126, 22)}
          <g opacity={0.4}>{arm(1)}</g>
          {arm()}
          {J(102, 22, 4.5)}
          <g style={an("pu2-bd", 102, 72)}>
            {torsoSeg(102, 72, 102, 112)}
            {Head(108, 60)}
            {/* پاها خم و جمع‌شده (فرم صحیح بارفیکس) */}
            {L(102, 112, 102, 146, 7)}
            {L(102, 146, 78, 128, 6.5)}
            {J(102, 146, 4)}
            {J(78, 128, 3.5)}
          </g>
        </g>
      ),
      anims: [["pu2-bd", tr(0, -26)], ["pu2-ua", `${tr(0, -26)} ${rot(a1)}`], ["pu2-fa", rot(a2)]],
    };
  },

  /* ---------- بالا آوردن پا در آویز: پاها صاف از عمق به افق ---------- */
  hangraise: () => {
    return {
      el: (
        <g>
          {posts(74, 126, 12)}
          {L(106, 58, 102, 36, 6.5, BODY, 0.45)}
          {L(102, 58, 102, 36, 6.5)}
          {L(102, 36, 102, 12, 6.5)}
          {J(102, 12, 4.5)}
          {torsoSeg(102, 58, 102, 98)}
          {Head(108, 46)}
          <g style={an("hr-lg", 102, 98)}>
            {L(102, 98, 102, 132, 7)}
            {L(102, 132, 104, 162, 6.5)}
            {J(102, 132, 4)}
            {J(104, 162, 3.5)}
          </g>
          {J(102, 98, 4)}
        </g>
      ),
      anims: [["hr-lg", rot(-75)]],
    };
  },

  /* ---------- لت سیم‌کش: میله از بالا به سینه، آرنج جلو-پایین ---------- */
  pulldown: () => {
    const S = pt(104, 74);
    const E0 = pt(108, 50), W0 = pt(114, 30);
    const W1 = pt(112, 62);
    const E1 = ik2(S, W1, 24, 22, "fwd");
    const [a1, a2] = chain3(S, E0, W0, S, E1, W1);
    const arm = (o = 1) => (
      <g style={an("pl-ua", 104, 74)} opacity={o}>
        {L(104, 74, 108, 50, 6.5, BODY, o)}
        <g style={an("pl-fa", 108, 50)}>
          {L(108, 50, 114, 30, 6.5, BODY, o)}
          {J(114, 30, 3.5, BODY, o)}
        </g>
      </g>
    );
    return {
      el: (
        <g>
          {ground()}
          {towerBack(146)}
          {/* صندلی و بدن نشسته */}
          {L(58, 78, 58, 150, 3, DIM, 0.6)}
          {L(70, 78, 70, 150, 3, DIM, 0.6)}
          <rect x={88} y={116} width={28} height={7} rx={3} fill="var(--surface2)" stroke={LINE} />
          {torsoSeg(106, 112, 104, 74)}
          {Head(110, 62)}
          {L(106, 112, 138, 102, 7)}
          {L(138, 102, 140, 132, 6.5)}
          {J(138, 102, 4)}
          {footAt(140)}
          {/* بالشتک ران */}
          <rect x={108} y={98} width={30} height={7} rx={3.5} fill="var(--surface2)" stroke={LINE} />
          <g opacity={0.4}>{arm(1)}</g>
          {arm()}
          {/* میله با سیم — بالا می‌رود پایین می‌آید */}
          <g style={an("pl-bar", 114, 30)}>
            {L(114, 30, 146, 20, 2, "var(--info)", 0.55)}
            {barStub(114, 30, 34)}
            {plate(96, 30, 6.5)}
            {plate(132, 30, 6.5)}
          </g>
          {towerFront(146)}
        </g>
      ),
      anims: [["pl-ua", rot(a1)], ["pl-fa", rot(a2)], ["pl-bar", tr(-2, 32)]],
    };
  },

  /* ---------- زیربغل قایقی: تنه به عقب، دست‌ها تا شکم ---------- */
  seatedrow: () => {
    const hip = pt(112, 112);
    const S0 = pt(103, 73), S1 = pt(114, 72);
    const E0 = pt(84, 86), W0 = pt(66, 96);
    const W1 = pt(104, 96);
    const E1 = ik2(S1, W1, 24, 22, "down");
    const [a1, a2] = chain3(S0, E0, W0, S1, E1, W1);
    const rT = ang(sub(S1, hip)) - ang(sub(S0, hip));
    return {
      el: (
        <g>
          {ground()}
          {towerBack(34)}
          {/* سکو و تخته پا */}
          <rect x={90} y={116} width={32} height={7} rx={3} fill="var(--surface2)" stroke={LINE} />
          <rect x={48} y={134} width={30} height={6} rx={3} fill="var(--surface2)" stroke={LINE} />
          {/* پاها ثابت */}
          {L(112, 112, 82, 112, 7)}
          {L(82, 112, 72, 138, 6.5)}
          {J(82, 112, 4)}
          <path d="M 62 134 L 86 134" stroke={BODY} strokeWidth={5} strokeLinecap="round" />
          {/* تنه — تاب عقب حول لگن */}
          <g style={an("sr-to", 112, 112)}>
            {torsoSeg(112, 112, 103, 73)}
            {Head(98, 62)}
          </g>
          {/* دست‌ها: کشیده جلو تا شکم */}
          <g opacity={0.4}>
            <g style={an("sr-arm", 103, 73)}>
              {L(103, 73, 84, 86, 6.5, BODY, 1)}
              <g style={an("sr-fa", 84, 86)}>
                {L(84, 86, 66, 96, 6.5, BODY, 1)}
                {L(66, 96, 36, 118, 2, "var(--info)", 0.55)}
                {J(66, 96, 3.5, BODY, 1)}
              </g>
            </g>
          </g>
          <g style={an("sr-arm", 103, 73)}>
            {L(103, 73, 84, 86, 6.5)}
            <g style={an("sr-fa", 84, 86)}>
              {L(84, 86, 66, 96, 6.5)}
              {L(66, 96, 36, 118, 2, "var(--info)", 0.55)}
              {J(66, 96, 3.5)}
            </g>
          </g>
          {towerFront(34)}
        </g>
      ),
      anims: [
        ["sr-to", rot(rT)],
        ["sr-arm", `${tr(S1.x - S0.x, S1.y - S0.y)} ${rot(a1)}`], ["sr-fa", rot(a2)],
      ],
    };
  },

  /* ---------- زیربغل خم: تنه ۵۵ درجه، میله از آویز تا دنده ---------- */
  row: () => {
    const H = pt(100, 100), A = pt(106, 156);
    const K = ik2(H, A, 34, 30, "fwd");
    const S = pt(132.8, 77.1);
    const E0 = pt(133, 101), W0 = pt(134, 122);
    const W1 = pt(124, 88);
    const E1 = ik2(S, W1, 24, 22, "up");
    const [a1, a2] = chain3(S, E0, W0, S, E1, W1);
    return {
      el: (
        <g>
          {ground()}
          {footAt(101, 0.4)}
          {footAt(106)}
          {L(100, 100, K.x, K.y, 7)}
          {L(K.x, K.y, A.x, A.y, 6.5)}
          {J(K.x, K.y, 4)}
          {/* تنه خم ۵۵ درجه — ثابت */}
          {torsoSeg(100, 100, 132.8, 77.1)}
          {Head(142, 70)}
          {/* دست‌ها */}
          <g opacity={0.4}>
            <g style={an("rw-ua", 132.8, 77.1)}>
              {L(132.8, 77.1, 133, 101, 6.5, BODY, 1)}
              <g style={an("rw-fa", 133, 101)}>
                {L(133, 101, 134, 122, 6.5, BODY, 1)}
                {J(134, 122, 3.5, BODY, 1)}
              </g>
            </g>
          </g>
          <g style={an("rw-ua", 132.8, 77.1)}>
            {L(132.8, 77.1, 133, 101, 6.5)}
            <g style={an("rw-fa", 133, 101)}>
              {L(133, 101, 134, 122, 6.5)}
              {J(134, 122, 3.5)}
            </g>
          </g>
          {/* میله: از آویز تا دنده */}
          <g style={an("rw-bar", 134, 124)}>
            {barStub(134, 124, 28)}
            {plate(121, 124, 7)}
            {plate(147, 124, 7)}
          </g>
        </g>
      ),
      anims: [["rw-ua", rot(a1)], ["rw-fa", rot(a2)], ["rw-bar", tr(-10, -36)]],
    };
  },

  /* ---------- جلو پا دستگاه: ران ثابت، ساق از عمود به افق ---------- */
  legext: () => {
    return {
      el: (
        <g>
          {ground()}
          {L(168, 58, 168, 158, 4, DIM, 0.6)}
          <rect x={160} y={68} width={16} height={22} rx={3} fill="var(--surface2)" stroke={LINE} />
          <rect x={160} y={94} width={16} height={22} rx={3} fill="var(--surface2)" stroke={LINE} />
          {/* صندلی و پشتی */}
          <rect x={76} y={108} width={32} height={7} rx={3} fill="var(--surface2)" stroke={LINE} />
          {Pth("M 82 108 L 72 74", 12, "var(--surface2)")}
          {torsoSeg(94, 108, 88, 70)}
          {Head(84, 56)}
          {L(88, 70, 106, 84, 6.5)}
          {L(106, 84, 110, 100, 6.5)}
          {J(106, 84, 3.5)}
          {/* ران ثابت افقی */}
          {L(94, 108, 128, 104, 7)}
          {J(128, 104, 4)}
          {/* ساق: دوران حول زانو */}
          <g style={an("lx-sh", 128, 104)}>
            {L(128, 104, 130, 134, 6.5)}
            {L(122, 120, 138, 120, 6, BRAND)}
            {J(130, 134, 3.5)}
          </g>
        </g>
      ),
      anims: [["lx-sh", rot(-90)]],
    };
  },

  /* ---------- پشت پا دستگاه خوابیده: ساق از پایین به سمت باسن ---------- */
  legcurl: () => {
    return {
      el: (
        <g>
          {ground()}
          {bench(36, 120, 100)}
          {torsoSeg(110, 94, 72, 90)}
          {Head(62, 88)}
          {L(110, 94, 142, 96, 7)}
          {J(142, 96, 4)}
          <g style={an("lc-sh", 142, 96)}>
            {L(142, 96, 144, 126, 6.5)}
            {L(136, 112, 152, 112, 6, BRAND)}
            {J(144, 126, 3.5)}
          </g>
        </g>
      ),
      anims: [["lc-sh", rot(115)]],
    };
  },

  /* ---------- پرس پا ۴۵ درجه: پاها خم می‌شوند، اسلِد روی ریل پایین می‌آید ---------- */
  legpress: () => {
    const hip = pt(72, 120);
    const A0 = pt(119, 83), A1 = pt(108, 96);
    const K0 = ik2(hip, A0, 34, 30, "up");
    const K1 = ik2(hip, A1, 34, 30, "up");
    const [r1, r2] = chain3(hip, K0, A0, hip, K1, A1);
    return {
      el: (
        <g>
          {/* ریل ۴۵ درجه */}
          {L(30, 42, 152, 158, 3, DIM, 0.5)}
          {/* صندلی و پشتی */}
          {Pth("M 77 115 L 49 87", 12, "var(--surface2)")}
          {Pth("M 52 126 L 76 126", 9, "var(--surface2)")}
          {torsoSeg(72, 120, 44, 92)}
          {Head(36, 84)}
          {/* پاها */}
          <g style={an("lp-th", 72, 120)}>
            {L(72, 120, K0.x, K0.y, 7)}
            <g style={an("lp-sh", K0.x, K0.y)}>
              {L(K0.x, K0.y, A0.x, A0.y, 6.5)}
              {J(K0.x, K0.y, 4)}
            </g>
          </g>
          {J(72, 120, 4)}
          {/* اسلِد: صفحه عمود بر ریل + کف پا روی آن */}
          <g style={an("lp-sl", A0.x, A0.y)}>
            {L(A0.x - 10, A0.y + 10, A0.x + 10, A0.y - 10, 8, BRAND)}
            <path d={`M ${A0.x - 8} ${A0.y + 6} L ${A0.x + 6} ${A0.y - 8}`} stroke={BODY} strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      ),
      anims: [
        ["lp-th", rot(r1)], ["lp-sh", rot(r2)], ["lp-sl", tr(A1.x - A0.x, A1.y - A0.y)],
      ],
    };
  },

  /* ---------- هیپ تراست: شانه ثابت روی نیمکت، لگن بالا، زانو ~۹۰ ---------- */
  hipthrust: () => {
    const S = pt(140, 106); /* شانه ثابت روی نیمکت */
    const H0 = pt(105, 132), H1 = pt(96, 110);
    const A = pt(120, 156);
    const K0 = ik2(H0, A, 34, 30, "fwd");
    const K1 = ik2(H1, A, 34, 30, "fwd");
    const [r1, r2] = chain3(H0, K0, A, H1, K1, A);
    const rT = ang(sub(S, H1)) - ang(sub(S, H0));
    return {
      el: (
        <g>
          {ground()}
          {bench(120, 164, 104)}
          {footAt(120)}
          {footAt(120, 0.4)}
          <g style={an("ht-hip", 105, 132)}>
            {/* پاها */}
            <g opacity={0.4}>
              <g style={an("ht-th", 105, 132)}>
                {L(105, 132, K0.x, K0.y, 6.5, BODY, 1)}
                <g style={an("ht-sh", K0.x, K0.y)}>
                  {L(K0.x, K0.y, A.x - 4, A.y, 6, BODY, 1)}
                  {J(K0.x, K0.y, 4, BODY, 1)}
                </g>
              </g>
            </g>
            <g style={an("ht-th", 105, 132)}>
              {L(105, 132, K0.x, K0.y, 7)}
              <g style={an("ht-sh", K0.x, K0.y)}>
                {L(K0.x, K0.y, A.x, A.y, 6.5)}
                {J(K0.x, K0.y, 4)}
              </g>
            </g>
            {/* تنه حول لگن صاف می‌شود — شانه روی نیمکت می‌ماند */}
            <g style={an("ht-to", 105, 132)}>
              {torsoSeg(105, 132, 140, 106)}
              {Head(152, 98)}
              {L(140, 106, 146, 118, 6.5)}
            </g>
            {/* میله روی لگن */}
            {plate(105, 134, 8)}
            {barStub(105, 134, 24)}
            {J(105, 132)}
          </g>
        </g>
      ),
      anims: [
        ["ht-hip", tr(H1.x - H0.x, H1.y - H0.y)],
        ["ht-th", rot(r1)], ["ht-sh", rot(r2)], ["ht-to", rot(rT)],
      ],
    };
  },

  /* ---------- پلانک ساعد: بدن صاف، تنفس ملایم ---------- */
  plank: () => {
    return {
      el: (
        <g>
          {ground()}
          <g style={an("pk-bd", 0, 0)}>
            {torsoSeg(128, 102, 86, 112)}
            {Pth("M 86 112 L 44 140", 7)}
            {L(44, 140, 40, 154, 5)}
            {Head(138, 96)}
            {L(128, 102, 128, 150, 6.5)}
            {L(128, 150, 146, 152, 6)}
            {J(128, 150, 3.5)}
            {J(128, 102, 4)}
          </g>
        </g>
      ),
      anims: [["pk-bd", tr(0, 2)]],
    };
  },

  /* ---------- کرانچ: زانو ۹۰، کف پا ثابت، کتف‌ها از زمین جدا ---------- */
  crunch: () => {
    return {
      el: (
        <g>
          {ground()}
          {footAt(110)}
          {L(88, 148, 106, 122, 7)}
          {L(106, 122, 110, 152, 6.5)}
          {J(106, 122, 4)}
          <g style={an("cr-to", 88, 148)}>
            {torsoSeg(88, 148, 128, 146)}
            {Head(140, 142)}
            {L(128, 146, 138, 134, 5)}
            {L(138, 134, 144, 126, 4.5)}
          </g>
          {J(88, 148, 4)}
        </g>
      ),
      anims: [["cr-to", rot(-30)]],
    };
  },

  /* ---------- بالا آوردن پا خوابیده: پاها صاف تا ~۷۰ درجه ---------- */
  legraise: () => {
    return {
      el: (
        <g>
          {ground()}
          {torsoSeg(90, 148, 130, 146)}
          {Head(142, 142)}
          {L(130, 146, 138, 152, 5)}
          <g style={an("lr-lg", 90, 148)}>
            {L(90, 148, 58, 151, 7)}
            {L(58, 151, 26, 151, 6.5)}
            {J(58, 151, 4)}
            {J(26, 151, 3.5)}
          </g>
          {J(90, 148, 4)}
        </g>
      ),
      anims: [["lr-lg", rot(70)]],
    };
  },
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

/* مدت پایه هر الگو (ثانیه) — حرکات چندمفصلی آرام‌تر */
const BASE_DUR: Partial<Record<Pattern, number>> = {
  squat: 3.2, hinge: 3, lunge: 3.1, hipthrust: 3, legpress: 3, plank: 3.8,
  bench: 2.8, fly: 2.8, ohp: 2.8, pulldown: 2.8, row: 2.8, seatedrow: 2.8,
  pushup: 2.9, dip: 2.7, pullup: 2.7, hangraise: 2.8,
  legext: 2.6, legcurl: 2.6, crunch: 2.6, legraise: 2.8,
  curl: 2.2, pushdown: 2.2, raise: 2.2, shrug: 2, calf: 2.1,
};

/* استایل کی‌فریم‌های همین الگو (فقط همان الگو، برای سبک ماندن در موبایل) */
const figKfCss = (() => {
  const cache = new Map<string, string>();
  return (fig: Fig) => {
    const parts: string[] = [];
    for (const [n, to] of fig.anims) {
      if (cache.has(n)) { parts.push(cache.get(n)!); continue; }
      const css = `@keyframes ${n}{from{transform:none}to{transform:${to}}}`;
      cache.set(n, css);
      parts.push(css);
    }
    return parts.join("");
  };
})();

/* ===== کامپوننت اصلی ===== */
export function ExerciseAnimation({
  exercise,
  className = "",
  controls = false,
}: {
  exercise: Exercise;
  className?: string;
  /** نمایش دکمه‌های پخش/توقف و آهسته (برای مودال آموزش) */
  controls?: boolean;
}) {
  const pattern = patternFor(exercise);
  const fig = FIGS[pattern]();
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  /* بهینه‌سازی موبایل: انیمیشن فقط وقتی در دید است اجرا می‌شود */
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { rootMargin: "60px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const base = BASE_DUR[pattern] ?? 2.6;
  const d = (base + ((exercise.id.length * 7) % 5) * 0.14) * (slow ? 1.9 : 1);
  const running = playing && inView;

  return (
    <div ref={boxRef} className={className}>
      <svg
        viewBox="0 0 200 170"
        className="w-full h-full block"
        role="img"
        aria-label={`انیمیشن آموزش ${exercise.name}`}
        style={{ "--d": `${d.toFixed(2)}s`, "--ps": running ? "running" : "paused" } as CSSProperties}
      >
        <style>{`${figKfCss(fig)}@media (prefers-reduced-motion: reduce){svg[style] g[style]{animation:none !important}}`}</style>
        {fig.el}
      </svg>
      {controls && (
        <div className="flex items-center justify-center gap-2 pt-2.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "توقف انیمیشن" : "پخش انیمیشن"}
            className="h-9 w-9 rounded-xl border border-line bg-surface2 flex items-center justify-center text-fg active:scale-90 transition-transform"
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setSlow((s) => !s)}
            aria-pressed={slow}
            className={`h-9 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-colors active:scale-95 ${
              slow ? "border-brand/40 bg-brand/12 text-brand" : "border-line bg-surface2 text-muted"
            }`}
          >
            <Timer size={14} /> آهسته
          </button>
        </div>
      )}
    </div>
  );
}
