/* نمای پیشرفت — نمودار حجم هفتگی، منحنی قدرت، توزیع عضلانی، نقشه فعالیت، رکوردها، سطح و مدال‌ها */
"use client";

import { useMemo, useState } from "react";
import {
  Activity, Award, Flame, Target, Timer, TrendingUp, Trophy,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid,
  Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useGym } from "@/lib/store";
import { MUSCLE_LABEL } from "@/lib/labels";
import {
  isoAddDays, isoToday, isoWeekStart, faDate, faFullDate, faWeekLabel,
} from "@/lib/jalali";
import {
  e1rmSeries, muscleVolume, records, sessionVolume, totals, weekStreak, weeklyVolume,
} from "@/lib/stats";
import { durText, faNum, kgToUnit, unitShort, w } from "@/lib/utils";
import { Bar as PBar, Card, Empty, SectionTitle, Stat, Tag } from "@/components/ui";

const DAY_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKS_SHOWN = 10;

/* ===== سطوح بر پایه تناژ کل ===== */
const LEVELS = [
  { min: 0, name: "تازه‌کار" },
  { min: 10, name: "مبتدی" },
  { min: 40, name: "فعال" },
  { min: 100, name: "سرسخت" },
  { min: 250, name: "حرفه‌ای" },
  { min: 600, name: "افسانه‌ای" },
];

export function ProgressView() {
  const sessions = useGym((s) => s.sessions);
  const exercises = useGym((s) => s.exercises);
  const settings = useGym((s) => s.settings);
  const [today] = useState(isoToday());

  const exMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const all = useMemo(() => totals(sessions), [sessions]);
  const recMap = useMemo(() => records(sessions), [sessions]);
  const streak = useMemo(() => weekStreak(sessions, today, isoWeekStart, isoAddDays), [sessions, today]);

  const weeks = useMemo(
    () => weeklyVolume(sessions, WEEKS_SHOWN, isoWeekStart, isoAddDays),
    [sessions]
  );
  const weekData = weeks.map((p) => ({
    label: faWeekLabel(p.weekStart),
    volume: Math.round(kgToUnit(p.volume, settings.unit)),
    count: p.count,
  }));

  const muscles = useMemo(() => muscleVolume(sessions, exMap), [sessions, exMap]);
  const radarData = muscles.slice(0, 8).map((m) => ({
    muscle: MUSCLE_LABEL[m.muscle as keyof typeof MUSCLE_LABEL] ?? m.muscle,
    volume: Math.round(kgToUnit(m.volume, settings.unit)),
  }));

  /* حرکات دارای رکورد برای منحنی قدرت */
  const recList = useMemo(
    () =>
      [...recMap.values()]
        .filter((r) => exMap.has(r.exerciseId))
        .sort((a, b) => b.bestE1rm - a.bestE1rm),
    [recMap, exMap]
  );
  const [curveId, setCurveId] = useState<string | null>(null);
  const curveExId = curveId ?? recList[0]?.exerciseId ?? null;
  const curvePts = useMemo(
    () => (curveExId ? e1rmSeries(sessions, curveExId) : []),
    [sessions, curveExId]
  );
  const curveData = curvePts.map((p) => ({
    label: faDate(p.date),
    value: +kgToUnit(p.value, settings.unit).toFixed(1),
  }));

  /* نقشه فعالیت — ۱۰ هفته اخیر از شنبه */
  const dailyMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of sessions) m.set(s.date, (m.get(s.date) ?? 0) + sessionVolume(s));
    return m;
  }, [sessions]);
  const grid = useMemo(() => {
    const start = isoWeekStart(today);
    const cols: { iso: string; v: number; future: boolean }[][] = [];
    let maxV = 0;
    for (let wk = WEEKS_SHOWN - 1; wk >= 0; wk--) {
      const col: { iso: string; v: number; future: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        const iso = isoAddDays(start, -7 * wk + d);
        const v = dailyMap.get(iso) ?? 0;
        const future = new Date(iso + "T12:00:00").getTime() > Date.now();
        col.push({ iso, v, future });
        if (v > maxV) maxV = v;
      }
      cols.push(col);
    }
    return { cols, maxV };
  }, [dailyMap, today]);

  /* سطح */
  const tons = all.volume / 1000;
  const levelIdx = LEVELS.reduce((acc, lv, i) => (tons >= lv.min ? i : acc), 0);
  const level = LEVELS[levelIdx];
  const next = LEVELS[levelIdx + 1];
  const levelPct = next ? (tons - level.min) / (next.min - level.min) : 1;

  /* مدال‌ها */
  const medals = [
    { title: "اولین جلسه", on: all.sessions >= 1, desc: "شروع کار" },
    { title: "۱۰ جلسه", on: all.sessions >= 10, desc: "عادت ساخته شد" },
    { title: "۵۰ جلسه", on: all.sessions >= 50, desc: "ثبات طلاست" },
    { title: "۱۰۰ تن", on: all.volume >= 100_000, desc: "تناژ سنگین" },
    { title: "۵۰۰ تن", on: all.volume >= 500_000, desc: "نیروی واقعی" },
    { title: "رکورد در ۵ حرکت", on: recMap.size >= 5, desc: "تنوع قدرتی" },
    { title: "۲ هفته پیاپی", on: streak >= 2, desc: "شروع استریک" },
    { title: "۸ هفته پیاپی", on: streak >= 8, desc: "دو ماه پیوسته" },
    { title: "هفته ۴ جلسه‌ای", on: weeks.some((x) => x.count >= 4), desc: "ریتم کامل" },
  ];

  const unitS = unitShort(settings.unit);

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-extrabold">پیشرفت</h1>
        <Card>
          <Empty
            icon={<TrendingUp size={26} />}
            title="هنوز داده‌ای برای نمایش نیست"
            desc="اولین جلسه‌ات را ثبت کن تا نمودارها، رکوردها و مدال‌ها فعال شوند."
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <h1 className="text-2xl font-extrabold">پیشرفت</h1>
        <Tag tone="brand">
          <Flame size={12} /> {faNum(streak)} هفته پیاپی
        </Tag>
      </div>

      {/* خلاصه کلی */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <Stat label="کل حجم" value={faNum(tons, 1) + " تن"} tone="brand" icon={<TrendingUp size={13} />} />
        <Stat label="جلسات" value={faNum(all.sessions)} tone="info" icon={<Activity size={13} />} />
        <Stat label="ست‌ها" value={faNum(all.sets)} icon={<Target size={13} />} />
        <Stat label="زمان تمرین" value={durText(all.minutes * 60000)} icon={<Timer size={13} />} />
      </div>

      {/* سطح */}
      <Card title="سطح تمرینی" subtitle={level.name === "افسانه‌ای" ? "به بالاترین سطح رسیدی!" : undefined}>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="h-12 w-12 rounded-2xl bg-gold/12 border border-gold/30 flex items-center justify-center text-gold shrink-0">
            <Award size={22} />
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between text-[13px] font-extrabold">
              <span>{level.name}</span>
              {next && <span className="text-[11px] text-muted font-medium">تا «{next.name}»: {faNum(Math.max(0, next.min - tons), 0)} تن</span>}
            </div>
            <PBar value={levelPct} className="mt-2" color="var(--gold)" height={10} />
          </div>
        </div>
      </Card>

      {/* حجم هفتگی */}
      <Card title="حجم تمرینی هفتگی" subtitle={`۱۰ هفته اخیر (${unitS})`}>
        <div dir="ltr" className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label" tick={{ fill: "var(--muted)", fontSize: 10 }}
                axisLine={{ stroke: "var(--line)" }} tickLine={false} interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "var(--muted)", fontSize: 10 }} tickLine={false}
                axisLine={false} width={44} tickFormatter={(v: number) => faNum(v)}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--surface)", border: "1px solid var(--line)",
                  borderRadius: 12, fontSize: 12, direction: "rtl", fontFamily: "inherit",
                }}
                labelStyle={{ color: "var(--fg)" }}
                formatter={(v) => [`${faNum(Number(v))} ${unitS}`, "حجم"]}
              />
              <Bar dataKey="volume" fill="var(--brand)" radius={[6, 6, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* منحنی قدرت */}
        <Card
          title="منحنی قدرت (۱RM تخمینی)"
          action={
            <select
              value={curveExId ?? ""} onChange={(e) => setCurveId(e.target.value)}
              className="h-9 max-w-[150px] px-2 bg-surface2 border border-line rounded-lg text-[11px] outline-none focus:border-brand/60"
            >
              {recList.map((r) => (
                <option key={r.exerciseId} value={r.exerciseId}>
                  {exMap.get(r.exerciseId)?.name ?? r.exerciseId}
                </option>
              ))}
            </select>
          }
        >
          {curveData.length < 2 ? (
            <Empty icon={<Trophy size={20} />} title="داده کافی نیست" desc="این حرکت را چند جلسه دیگر ثبت کن تا منحنی ساخته شود." />
          ) : (
            <div dir="ltr" className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label" tick={{ fill: "var(--muted)", fontSize: 9 }}
                    axisLine={{ stroke: "var(--line)" }} tickLine={false} interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fill: "var(--muted)", fontSize: 10 }} tickLine={false}
                    axisLine={false} width={40} domain={["dataMin - 5", "dataMax + 5"]}
                    tickFormatter={(v: number) => faNum(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--surface)", border: "1px solid var(--line)",
                      borderRadius: 12, fontSize: 12, direction: "rtl", fontFamily: "inherit",
                    }}
                    labelStyle={{ color: "var(--fg)" }}
                    formatter={(v) => [`${faNum(Number(v))} ${unitS}`, "۱RM تخمینی"]}
                  />
                  <Line type="monotone" dataKey="value" stroke="var(--gold)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--gold)" }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* توزیع عضلانی */}
        <Card title="توزیع حجم بین عضله‌ها">
          {radarData.length < 3 ? (
            <Empty icon={<Target size={20} />} title="داده کافی نیست" desc="با حرکات متنوع‌تر، نقشه عضلانی کامل‌تر می‌شود." />
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="var(--line)" />
                  <PolarAngleAxis dataKey="muscle" tick={{ fill: "var(--muted)", fontSize: 10 }} />
                  <Radar dataKey="volume" stroke="var(--brand)" fill="var(--brand)" fillOpacity={0.28} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex flex-col gap-1.5 mt-2">
            {muscles.slice(0, 4).map((m) => (
              <div key={m.muscle} className="flex items-center gap-2 text-[12px]">
                <span className="w-20 shrink-0 text-muted">{MUSCLE_LABEL[m.muscle as keyof typeof MUSCLE_LABEL] ?? m.muscle}</span>
                <PBar value={muscles[0].volume ? m.volume / muscles[0].volume : 0} height={7} className="flex-1" />
                <span className="w-16 text-left tabular text-[11px] text-muted shrink-0">{w(m.volume, settings.unit, 0)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* نقشه فعالیت */}
      <Card title="نقشه فعالیت" subtitle="۱۰ هفته اخیر — شنبه تا جمعه">
        <div className="flex gap-2 items-stretch" dir="ltr">
          {/* برچسب روزها */}
          <div className="flex flex-col justify-between py-0.5 text-[10px] text-muted shrink-0">
            {DAY_SHORT.map((d, i) => (
              <span key={i} className="h-[13px] leading-[13px]">{d}</span>
            ))}
          </div>
          <div className="flex-1 flex gap-[3px] overflow-hidden">
            {grid.cols.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-[3px] flex-1 min-w-0">
                {col.map((cell) => {
                  const intensity = cell.v === 0 || grid.maxV === 0 ? 0 : cell.v / grid.maxV;
                  const bg =
                    cell.future
                      ? "transparent"
                      : cell.v === 0
                        ? "var(--surface2)"
                        : `color-mix(in oklab, var(--brand) ${Math.round(18 + intensity * 82)}%, var(--surface2))`;
                  return (
                    <div
                      key={cell.iso}
                      title={`${faFullDate(cell.iso)}${cell.v > 0 ? ` — ${w(cell.v, settings.unit, 0)}` : ""}`}
                      className="h-[13px] rounded-[3px] flex-1 min-w-0"
                      style={{ background: bg, border: cell.future ? "none" : "1px solid var(--line)" }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between mt-2.5 text-[10px] text-muted" dir="ltr">
          <span>{faWeekLabel(grid.cols[0]?.[0].iso ?? today)}</span>
          <span className="flex items-center gap-1">
            کم
            {[0.15, 0.4, 0.65, 0.9].map((o) => (
              <span key={o} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: `color-mix(in oklab, var(--brand) ${Math.round(o * 100)}%, var(--surface2))` }} />
            ))}
            زیاد
          </span>
          <span>امروز</span>
        </div>
      </Card>

      {/* رکوردها */}
      <Card title="رکوردهای شخصی" subtitle={`${faNum(recList.length)} حرکت با رکورد ثبت‌شده`}>
        {recList.length === 0 ? (
          <Empty icon={<Trophy size={20} />} title="هنوز رکوردی ثبت نشده" desc="با وزن‌های چالشی، رکورد جدید بساز." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-[11px] text-muted border-b border-line">
                  <th className="text-right font-semibold py-2 pe-3">حرکت</th>
                  <th className="text-center font-semibold py-2 px-2">بهترین ست</th>
                  <th className="text-center font-semibold py-2 px-2">۱RM تخمینی</th>
                  <th className="text-left font-semibold py-2 ps-3">تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {recList.slice(0, 12).map((r) => {
                  const ex = exMap.get(r.exerciseId);
                  return (
                    <tr key={r.exerciseId} className="border-b border-line/60 last:border-0">
                      <td className="py-2.5 pe-3 font-bold truncate max-w-[180px]">{ex?.name ?? r.exerciseId}</td>
                      <td className="py-2.5 px-2 text-center tabular">
                        {r.bestSet ? `${w(r.bestSet.weight, settings.unit)} × ${faNum(r.bestSet.reps)}` : "—"}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular text-gold font-extrabold">{w(r.bestE1rm, settings.unit)}</td>
                      <td className="py-2.5 ps-3 text-left text-[11px] text-muted whitespace-nowrap">{faDate(r.date)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* مدال‌ها */}
      <SectionTitle>مدال‌ها</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5">
        {medals.map((m) => (
          <div
            key={m.title}
            className={`rounded-2xl border p-3.5 flex flex-col items-center text-center gap-1.5 transition-all ${
              m.on ? "border-gold/40 bg-gold/10 text-gold" : "border-line bg-surface text-muted opacity-45"
            }`}
          >
            <Award size={20} />
            <span className="text-[12px] font-extrabold leading-4">{m.title}</span>
            <span className="text-[10px] opacity-80">{m.desc}</span>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-muted text-center">
        ۱RM تخمینی با فرمول اپلی محاسبه می‌شود: وزن × (۱ + تکرار ÷ ۳۰)
      </p>
    </div>
  );
}
