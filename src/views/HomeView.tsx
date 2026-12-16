/* نمای خانه — خلاصه امروز، هدف هفته، پیشنهاد تمرین و آخرین جلسات */
"use client";

import { useMemo, useState } from "react";
import {
  Activity, CalendarDays, ChevronLeft, Dumbbell, Flame, Layers, Play,
  Target, Timer, TrendingUp, Trophy,
} from "lucide-react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { isoAddDays, isoToday, isoWeekStart, faFullDate, faDate, faTime, faWeekLabel } from "@/lib/jalali";
import { sessionVolume, sessionSetCount, sessionsInWeek, totals, weekStreak, records } from "@/lib/stats";
import { durText, faNum, tonnage, w } from "@/lib/utils";
import { Btn, Card, Empty, Ring, SectionTitle, Stat, Tag } from "@/components/ui";

export function HomeView() {
  const { sessions, routines, profile, settings, activeSession, exercises } = useGym();
  const goto = useNav((s) => s.goto);
  const startSession = useGym((s) => s.startSession);
  const [today] = useState(isoToday());

  const weekStart = isoWeekStart(today);
  const weekSessions = useMemo(() => sessionsInWeek(sessions, weekStart), [sessions, weekStart]);
  const weekVol = weekSessions.reduce((a, s) => a + sessionVolume(s), 0);
  const streak = useMemo(() => weekStreak(sessions, today, isoWeekStart, isoAddDays), [sessions, today]);
  const all = useMemo(() => totals(sessions), [sessions]);
  const recCount = useMemo(() => records(sessions).size, [sessions]);

  /* جلسه‌ی پیشنهادی: چرخش روزهای برنامه‌ی آخر */
  const suggestion = useMemo(() => {
    if (routines.length === 0) return null;
    const withRid = sessions.filter((s) => s.routineId);
    const lastRid = withRid[withRid.length - 1]?.routineId;
    const routine = routines.find((r) => r.id === lastRid) ?? routines[0];
    if (routine.days.length === 0) return null;
    const doneCount = sessions.filter((s) => s.routineId === routine.id).length;
    const day = routine.days[doneCount % routine.days.length];
    return { routine, day };
  }, [routines, sessions]);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "صبح‌ بخیر";
    if (h < 18) return "وقت بخیر";
    return "شب بخیر";
  })();

  const recent = [...sessions].sort((a, b) => b.start - a.start).slice(0, 3);

  return (
    <div className="flex flex-col gap-5">
      {/* سلام */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted flex items-center gap-1.5">
            <CalendarDays size={13} /> {faFullDate(today)}
          </p>
          <h1 className="text-2xl font-extrabold mt-1">
            {greeting}{profile.name ? `، ${profile.name}` : ""}!
          </h1>
        </div>
        <div className="flex items-center gap-1.5 text-brand">
          <Flame size={18} />
          <span className="text-xl font-extrabold tabular">{faNum(streak)}</span>
          <span className="text-xs text-muted font-medium">هفته پیاپی</span>
        </div>
      </div>

      {/* بنر جلسه فعال */}
      {activeSession && (
        <button
          type="button" onClick={() => goto("train")}
          className="w-full text-right flex items-center gap-3 rounded-2xl border border-brand/40 bg-brand/10 p-4 anim-pop hover:bg-brand/15 transition-colors"
        >
          <div className="h-11 w-11 rounded-xl bg-brand text-white flex items-center justify-center shrink-0 anim-pulse">
            <Timer size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-brand">جلسه در جریان — {activeSession.name}</p>
            <p className="text-[11px] text-muted mt-0.5">
              {faNum(activeSession.exercises.length)} حرکت · ادامه بده
            </p>
          </div>
          <ChevronLeft size={18} className="text-brand shrink-0" />
        </button>
      )}

      {/* هدف هفته */}
      <Card title="هدف این هفته" subtitle={`از ${faWeekLabel(weekStart)}`}>
        <div className="flex items-center gap-5 flex-wrap">
          <Ring value={settings.weeklyGoal ? weekSessions.length / settings.weeklyGoal : 0} size={104} stroke={10}>
            <span className="text-2xl font-extrabold tabular leading-none">{faNum(weekSessions.length)}</span>
            <span className="text-[10px] text-muted mt-1">از {faNum(settings.weeklyGoal)} جلسه</span>
          </Ring>
          <div className="grid grid-cols-2 gap-2.5 flex-1 min-w-[220px]">
            <Stat label="حجم هفته" value={tonnage(weekVol) + " تن"} tone="brand" icon={<TrendingUp size={13} />} />
            <Stat label="ست‌های هفته" value={faNum(weekSessions.reduce((a, s) => a + sessionSetCount(s), 0))} icon={<Target size={13} />} />
            <Stat label="کل جلسات" value={faNum(all.sessions)} tone="info" icon={<Activity size={13} />} />
            <Stat label="رکوردها" value={faNum(recCount)} tone="gold" icon={<Trophy size={13} />} />
          </div>
        </div>
      </Card>

      {/* پیشنهاد تمرین */}
      {!activeSession && suggestion && (
        <Card
          title="پیشنهاد امروز" subtitle={`از برنامه «${suggestion.routine.name}»`}
          action={<Tag tone="brand">{suggestion.routine.tag ?? "برنامه"}</Tag>}
        >
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <p className="font-bold text-[15px]">{suggestion.day.name}</p>
              <p className="text-xs text-muted mt-1">{faNum(suggestion.day.exerciseIds.length)} حرکت</p>
              <div className="flex gap-1.5 flex-wrap mt-2.5">
                {suggestion.day.exerciseIds.slice(0, 4).map((id) => (
                  <Tag key={id}>{exercises.find((e) => e.id === id)?.name ?? id}</Tag>
                ))}
                {suggestion.day.exerciseIds.length > 4 && <Tag>+{faNum(suggestion.day.exerciseIds.length - 4)}</Tag>}
              </div>
            </div>
            <Btn
              variant="primary" size="lg"
              onClick={() => {
                startSession(suggestion.day.exerciseIds, suggestion.day.name, suggestion.routine.id);
                goto("train");
              }}
            >
              <Play size={16} /> شروع جلسه
            </Btn>
          </div>
        </Card>
      )}

      {/* آخرین جلسات */}
      <div>
        <SectionTitle
          action={
            <Btn variant="ghost" size="sm" onClick={() => goto("progress")}>
              همه در پیشرفت <ChevronLeft size={14} />
            </Btn>
          }
        >
          آخرین جلسات
        </SectionTitle>
        {recent.length === 0 ? (
          <Card>
            <Empty
              icon={<Dumbbell size={26} />}
              title="هنوز تمرینی ثبت نشده"
              desc="اولین جلسه‌ات را از تمرین شروع کن — عضله‌ها را انتخاب کن و ثبت را بزن."
              action={<Btn variant="primary" onClick={() => goto("train")}><Play size={15} /> شروع تمرین</Btn>}
            />
          </Card>
        ) : (
          <div className="flex flex-col gap-2.5">
            {recent.map((s) => (
              <Card key={s.id} pad={false} className="hover:border-muted/40 transition-colors">
                <div className="flex items-center gap-3 p-4">
                  <div className="h-10 w-10 rounded-xl bg-surface2 border border-line flex items-center justify-center text-muted shrink-0">
                    <Layers size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold truncate">{s.name ?? "جلسه تمرین"}</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {faDate(s.date)} · ساعت {faTime(s.start)} · {durText((s.end ?? s.start) - s.start)}
                    </p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-[13px] font-extrabold tabular text-brand">{w(sessionVolume(s), settings.unit, 0)}</p>
                    <p className="text-[10px] text-muted">{faNum(sessionSetCount(s))} ست</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}