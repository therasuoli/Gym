/* نمای تمرین — نقشه بدن، انتخاب عضله و حرکات، شروع جلسه */
"use client";

import { useMemo, useState } from "react";
import { Dumbbell, Play, Sparkles, X } from "lucide-react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { BodyMap } from "@/components/BodyMap";
import { ExercisePicker } from "@/components/ExercisePicker";
import { EQUIPMENT_LABEL, LEVEL_LABEL, MUSCLE_LABEL } from "@/lib/labels";
import { isoToday, faFullDate } from "@/lib/jalali";
import { lastSetOf } from "@/lib/stats";
import type { Muscle } from "@/lib/types";
import { faNum, w } from "@/lib/utils";
import { Btn, Card, Chip, Empty, SectionTitle, Tag } from "@/components/ui";

export function TrainView() {
  const { exercises, routines, sessions, settings } = useGym();
  const startSession = useGym((s) => s.startSession);
  const goto = useNav((s) => s.goto);
  const [picked, setPicked] = useState<Muscle[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [today] = useState(isoToday());

  const toggleMuscle = (m: Muscle) =>
    setPicked((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]));

  /* پیشنهاد بر اساس عضله‌های انتخاب‌شده */
  const suggestions = useMemo(() => {
    if (picked.length === 0) return [];
    return exercises
      .filter((e) => picked.includes(e.primary))
      .sort((a, b) => a.level - b.level)
      .slice(0, 14)
      .map((e) => {
        const last = lastSetOf(sessions, e.id);
        return { ex: e, last };
      });
  }, [exercises, picked, sessions]);

  const totalChosen = chosen.length;

  const begin = () => {
    startSession(chosen, picked.length ? `جلسه ${picked.map((m) => MUSCLE_LABEL[m]).join(" و ")}` : "جلسه آزاد");
    goto("train");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">{faFullDate(today)}</p>
          <h1 className="text-2xl font-extrabold mt-1">تمرین</h1>
        </div>
        <Btn variant="ghost" size="sm" onClick={() => setPickerOpen(true)}>
          <Dumbbell size={14} /> انتخاب دستی حرکات
        </Btn>
      </div>

      {/* نقشه بدن */}
      <Card
        title="کدام عضله‌ها را می‌خواهی امروز کار کنی؟"
        subtitle="روی عضله‌ها در نقشه بزن یا از چیپ‌ها انتخاب کن"
        action={picked.length > 0 ? (
          <Btn variant="ghost" size="sm" onClick={() => { setPicked([]); setChosen([]); }}>
            <X size={14} /> پاک کردن
          </Btn>
        ) : undefined}
      >
        <BodyMap selected={picked} onToggle={toggleMuscle} />
        {picked.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mt-3 justify-center">
            {picked.map((m) => (
              <Chip key={m} active tone="brand" onClick={() => toggleMuscle(m)}>
                {MUSCLE_LABEL[m]} <X size={11} />
              </Chip>
            ))}
          </div>
        )}
      </Card>

      {/* پیشنهادها */}
      {picked.length > 0 && (
        <div>
          <SectionTitle>
            <Sparkles size={16} className="text-brand" /> حرکات پیشنهادی
          </SectionTitle>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {suggestions.map(({ ex, last }) => {
              const on = chosen.includes(ex.id);
              return (
                <button
                  key={ex.id} type="button"
                  onClick={() => setChosen((c) => (on ? c.filter((x) => x !== ex.id) : [...c, ex.id]))}
                  className={`text-right flex items-center gap-3 rounded-2xl border p-3.5 transition-all active:scale-[0.98] ${
                    on ? "border-brand/60 bg-brand/8" : "border-line bg-surface hover:border-muted/40"
                  }`}
                >
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    on ? "bg-brand text-white border-brand" : "bg-surface2 border-line text-muted"
                  }`}>
                    <Dumbbell size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold truncate">{ex.name}</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {MUSCLE_LABEL[ex.primary]} · {EQUIPMENT_LABEL[ex.equipment]} · {LEVEL_LABEL[ex.level]}
                    </p>
                    {last && (
                      <p className="text-[11px] text-info mt-1">
                        آخرین: {w(last.weight, settings.unit)} × {faNum(last.reps)}
                      </p>
                    )}
                  </div>
                  <span className={`h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 ${
                    on ? "bg-brand border-brand text-white" : "border-line text-transparent"
                  }`}>
                    <Play size={12} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* شروع سریع از برنامه‌ها */}
      {routines.length > 0 && (
        <Card title="یا از برنامه‌ها شروع کن">
          <div className="flex flex-col gap-2">
            {routines.slice(0, 3).map((r) => (
              <div key={r.id} className="flex items-center gap-2 flex-wrap">
                <Tag tone="info">{r.name}</Tag>
                {r.days.map((d, i) => (
                  <Chip key={i} onClick={() => { startSession(d.exerciseIds, d.name, r.id); goto("train"); }}>
                    {d.name}
                  </Chip>
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* نوار شروع */}
      <div className="sticky bottom-20 lg:bottom-4 z-20">
        <div className="bg-surface/92 backdrop-blur border border-line rounded-2xl p-3 flex items-center gap-3 shadow-xl">
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold">
              {totalChosen > 0 ? `${faNum(totalChosen)} حرکت انتخاب شده` : picked.length ? "حرکت‌ها را انتخاب کن" : "جلسه آزاد یا انتخاب عضله"}
            </p>
            <p className="text-[11px] text-muted">می‌توانی داخل جلسه هم حرکت اضافه کنی</p>
          </div>
          <Btn variant="primary" size="lg" onClick={begin}>
            <Play size={16} /> شروع جلسه
          </Btn>
        </div>
      </div>

      {exercises.length === 0 && (
        <Empty icon={<Dumbbell size={24} />} title="حرکتی موجود نیست" desc="بانک حرکات خالی است." />
      )}

      {/* انتخابگر دستی */}
      <ExercisePicker
        open={pickerOpen} onClose={() => setPickerOpen(false)}
        selectedIds={chosen}
        onTogglePick={(id) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))}
      />
    </div>
  );
}