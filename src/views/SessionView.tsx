/* نمای جلسه فعال — ثبت ست‌ها، وزن و تکرار، تایمر استراحت خودکار، پایان جلسه */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check, Info, Plus, Trash2, Trophy, X,
} from "lucide-react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { ExercisePicker } from "@/components/ExercisePicker";
import { Modal, Btn, IconBtn, Tag } from "@/components/ui";
import { EQUIPMENT_LABEL, MUSCLE_LABEL, SET_TYPE_LABEL, SET_TYPE_ORDER } from "@/lib/labels";
import { doneSets, sessionVolume } from "@/lib/stats";
import type { SetType } from "@/lib/types";
import { beep, faNum, mmss, w } from "@/lib/utils";

/* گام وزن بر اساس واحد */
const weightStep = (unit: "kg" | "lb") => (unit === "kg" ? 2.5 : 5);

function Elapsed({ start }: { start: number }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular">{mmss((Date.now() - start) / 1000)}</span>;
}

export function SessionView() {
  const { activeSession, exercises, settings, sessions } = useGym();
  const { updateSet, addSet, removeSet, addExerciseToSession, removeExerciseFromSession, cancelSession, finishSession, startRest, toastIt } = useGym();
  const goto = useNav((s) => s.goto);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [infoId, setInfoId] = useState<string | null>(null);

  const exMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  if (!activeSession) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted text-sm">جلسه فعالی وجود ندارد.</p>
        <Btn className="mt-4" variant="primary" onClick={() => goto("train")}>رفتن به تمرین</Btn>
      </div>
    );
  }

  const vol = sessionVolume(activeSession);
  const setCount = activeSession.exercises.reduce((a, se) => a + doneSets(se).length, 0);

  const markDone = (exIdx: number, setId: string, done: boolean) => {
    updateSet(exIdx, setId, { done });
    if (done) {
      if (settings.sound) beep(660, 120, 0.12);
      startRest(settings.restSeconds);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-2">
      {/* هدر جلسه */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[180px]">
          <p className="text-xs text-muted">جلسه در جریان</p>
          <h1 className="text-xl font-extrabold mt-0.5">{activeSession.name ?? "جلسه آزاد"}</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-surface border border-line rounded-xl px-3 h-10 flex items-center gap-2 text-[13px] font-bold">
            <span className="text-muted text-[11px]">زمان</span>
            <Elapsed start={activeSession.start} />
          </div>
          <div className="bg-surface border border-line rounded-xl px-3 h-10 flex items-center gap-2 text-[13px] font-bold">
            <span className="text-muted text-[11px]">ست</span>
            <span className="tabular">{faNum(setCount)}</span>
          </div>
          <div className="bg-surface border border-brand/40 rounded-xl px-3 h-10 flex items-center gap-2 text-[13px] font-bold text-brand">
            <span className="text-muted text-[11px]">حجم</span>
            <span className="tabular">{w(vol, settings.unit, 0)}</span>
          </div>
        </div>
      </div>

      {/* حرکات */}
      {activeSession.exercises.length === 0 && (
        <div className="bg-surface border border-line rounded-2xl p-8 text-center">
          <p className="text-sm text-muted">جلسه خالی است — حرکت اضافه کن.</p>
          <Btn className="mt-3" variant="primary" onClick={() => setPickerOpen(true)}>
            <Plus size={15} /> افزودن حرکت
          </Btn>
        </div>
      )}

      {activeSession.exercises.map((se, exIdx) => {
        const ex = exMap.get(se.exerciseId);
        const last = [...sessions].sort((a, b) => b.start - a.start)
          .flatMap((s) => s.exercises.filter((x) => x.exerciseId === se.exerciseId))[0];
        return (
          <section key={se.exerciseId} className="bg-surface border border-line rounded-2xl overflow-hidden">
            <header className="flex items-center gap-3 p-4 pb-3 border-b border-line/70">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] truncate">{ex?.name ?? se.exerciseId}</p>
                <p className="text-[11px] text-muted mt-0.5">
                  {ex ? `${MUSCLE_LABEL[ex.primary]} · ${EQUIPMENT_LABEL[ex.equipment]}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <IconBtn title="راهنمای حرکت" onClick={() => setInfoId(se.exerciseId)}><Info size={16} /></IconBtn>
                <IconBtn title="حذف حرکت" tone="danger" onClick={() => removeExerciseFromSession(exIdx)}>
                  <Trash2 size={15} />
                </IconBtn>
              </div>
            </header>

            {/* سرستون جدول */}
            <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-2 px-4 pt-3 text-[10px] text-muted font-semibold">
              <span className="w-10 text-center">ست</span>
              <span className="text-center">وزن ({settings.unit === "kg" ? "kg" : "lb"})</span>
              <span className="text-center">تکرار</span>
              <span className="w-11 text-center">RPE</span>
              <span className="w-9 text-center">ثبت</span>
            </div>

            <div className="p-3 pt-2 flex flex-col gap-1.5">
              {se.sets.map((st, i) => (
                <div
                  key={st.id}
                  className={`grid grid-cols-[auto_1fr_1fr_auto_auto] gap-2 items-center rounded-xl p-1.5 transition-colors ${
                    st.done ? "bg-good/8" : "hover:bg-surface2/70"
                  }`}
                >
                  {/* شماره و نوع */}
                  <button
                    type="button"
                    title="نوع ست را عوض کن"
                    onClick={() => {
                      const idx = SET_TYPE_ORDER.indexOf(st.type);
                      const next = SET_TYPE_ORDER[(idx + 1) % SET_TYPE_ORDER.length];
                      updateSet(exIdx, st.id, { type: next as SetType });
                    }}
                    className={`w-10 h-11 rounded-xl border flex flex-col items-center justify-center gap-0 transition-colors ${
                      st.type === "normal" ? "border-line bg-surface2 text-fg"
                      : st.type === "warmup" ? "border-info/40 bg-info/10 text-info"
                      : st.type === "drop" ? "border-gold/40 bg-gold/10 text-gold"
                      : "border-bad/40 bg-bad/10 text-bad"
                    }`}
                  >
                    <span className="text-[13px] font-extrabold tabular leading-none">{faNum(i + 1)}</span>
                    <span className="text-[8px] font-bold leading-3 mt-0.5">{SET_TYPE_LABEL[st.type]}</span>
                  </button>

                  {/* وزن */}
                  <div className="flex items-center" dir="ltr">
                    <button
                      type="button" onClick={() => updateSet(exIdx, st.id, { weight: Math.max(0, +(st.weight - weightStep(settings.unit)).toFixed(3)) })}
                      className="h-10 w-8 rounded-lg bg-surface2 border border-line text-fg font-bold hover:bg-line transition-colors"
                    >−</button>
                    <input
                      type="number" inputMode="decimal" value={st.weight}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        updateSet(exIdx, st.id, { weight: Number.isNaN(n) ? 0 : Math.max(0, n) });
                      }}
                      className="h-10 w-full min-w-0 text-center bg-transparent text-[14px] font-extrabold tabular outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button" onClick={() => updateSet(exIdx, st.id, { weight: +(st.weight + weightStep(settings.unit)).toFixed(3) })}
                      className="h-10 w-8 rounded-lg bg-surface2 border border-line text-fg font-bold hover:bg-line transition-colors"
                    >+</button>
                  </div>

                  {/* تکرار */}
                  <div className="flex items-center" dir="ltr">
                    <button
                      type="button" onClick={() => updateSet(exIdx, st.id, { reps: Math.max(0, st.reps - 1) })}
                      className="h-10 w-8 rounded-lg bg-surface2 border border-line text-fg font-bold hover:bg-line transition-colors"
                    >−</button>
                    <input
                      type="number" inputMode="numeric" value={st.reps}
                      onChange={(e) => {
                        const n = parseInt(e.target.value, 10);
                        updateSet(exIdx, st.id, { reps: Number.isNaN(n) ? 0 : Math.max(0, n) });
                      }}
                      className="h-10 w-full min-w-0 text-center bg-transparent text-[14px] font-extrabold tabular outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button" onClick={() => updateSet(exIdx, st.id, { reps: st.reps + 1 })}
                      className="h-10 w-8 rounded-lg bg-surface2 border border-line text-fg font-bold hover:bg-line transition-colors"
                    >+</button>
                  </div>

                  {/* RPE */}
                  <button
                    type="button"
                    title="سطح شدت RPE — برای تغییر بزن"
                    onClick={() => {
                      const seq = [undefined, 7, 7.5, 8, 8.5, 9, 9.5, 10];
                      const idx = st.rpe == null ? 0 : seq.findIndex((x) => x === st.rpe);
                      const next = seq[(idx + 1) % seq.length];
                      updateSet(exIdx, st.id, { rpe: next });
                    }}
                    className={`h-11 w-11 rounded-xl border flex items-center justify-center text-[12px] font-extrabold tabular transition-all active:scale-90 ${
                      st.rpe != null ? "bg-gold/12 border-gold/40 text-gold" : "border-line bg-surface2 text-muted/60"
                    }`}
                  >
                    {st.rpe != null ? faNum(st.rpe, 1) : "—"}
                  </button>

                  {/* ثبت */}
                  <button
                    type="button" onClick={() => markDone(exIdx, st.id, !st.done)}
                    className={`h-11 w-9 rounded-xl border flex items-center justify-center transition-all active:scale-90 ${
                      st.done ? "bg-good border-good text-white" : "border-line bg-surface2 text-muted hover:border-good/50 hover:text-good"
                    }`}
                    title={st.done ? "لغو ثبت" : "ثبت ست"}
                  >
                    <Check size={18} strokeWidth={3} />
                  </button>
                </div>
              ))}

              <div className="flex items-center gap-2 pt-1">
                <Btn variant="ghost" size="sm" onClick={() => addSet(exIdx)}>
                  <Plus size={14} /> ست جدید
                </Btn>
                <Btn
                  variant="ghost" size="sm" title="حذف آخرین ست"
                  onClick={() => {
                    if (se.sets.length > 1) removeSet(exIdx, se.sets[se.sets.length - 1].id);
                    else removeSet(exIdx, se.sets[0]?.id);
                  }}
                >
                  <X size={14} /> ست آخر
                </Btn>
                {last && (
                  <span className="text-[11px] text-info mr-auto">
                    جلسه قبل: {w(last.sets.filter((s) => s.done).at(-1)?.weight ?? 0, settings.unit)} × {faNum(last.sets.filter((s) => s.done).at(-1)?.reps ?? 0)}
                  </span>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* افزودن حرکت */}
      <Btn variant="soft" onClick={() => setPickerOpen(true)} className="w-full h-12">
        <Plus size={16} /> افزودن حرکت به جلسه
      </Btn>

      {/* نوار پایانی */}
      <div className="sticky bottom-20 lg:bottom-4 z-20">
        <div className="bg-surface/92 backdrop-blur border border-line rounded-2xl p-3 flex items-center gap-2.5 shadow-xl">
          <Btn variant="danger" onClick={() => setCancelOpen(true)}>
            <X size={15} /> لغو
          </Btn>
          <Btn
            variant="primary" className="flex-1"
            onClick={() => setFinishOpen(true)}
          >
            <Trophy size={16} /> پایان جلسه — {faNum(setCount)} ست · {w(vol, settings.unit, 0)}
          </Btn>
        </div>
      </div>

      {/* انتخابگر حرکت */}
      <ExercisePicker
        open={pickerOpen} onClose={() => setPickerOpen(false)}
        multi={false}
        onAdd={(id) => { addExerciseToSession(id); toastIt("حرکت اضافه شد"); }}
      />

      {/* پایان جلسه */}
      <Modal open={finishOpen} onClose={() => setFinishOpen(false)} title="جلسه چطور بود؟">
        <div className="grid grid-cols-3 gap-2.5">
          {([
            { v: 1, label: "ضعیف", tone: "border-bad/50 bg-bad/10 text-bad hover:bg-bad/20" },
            { v: 2, label: "معمول", tone: "border-info/50 bg-info/10 text-info hover:bg-info/20" },
            { v: 3, label: "عالی", tone: "border-good/50 bg-good/10 text-good hover:bg-good/20" },
          ] as const).map((f) => (
            <button
              key={f.v} type="button"
              onClick={() => { setFinishOpen(false); finishSession(f.v); goto("home"); }}
              className={`h-20 rounded-2xl border font-bold text-sm transition-all active:scale-95 ${f.tone}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted mt-3 text-center">
          ست‌های ثبت‌شده ذخیره می‌شوند و رکوردهای جدید چک می‌شوند.
        </p>
      </Modal>

      {/* لغو جلسه */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="لغو جلسه؟">
        <p className="text-sm text-muted leading-6">همه‌ی ست‌های این جلسه از بین می‌رود و قابل بازگشت نیست.</p>
        <div className="flex gap-2 mt-4">
          <Btn variant="soft" className="flex-1" onClick={() => setCancelOpen(false)}>بازگشت</Btn>
          <Btn variant="danger" className="flex-1" onClick={() => { setCancelOpen(false); cancelSession(); goto("home"); }}>
            بله، لغو کن
          </Btn>
        </div>
      </Modal>

      {/* راهنمای حرکت */}
      <Modal open={!!infoId} onClose={() => setInfoId(null)} title={exMap.get(infoId ?? "")?.name ?? ""}>
        {infoId && (() => {
          const ex = exMap.get(infoId);
          if (!ex) return null;
          return (
            <div className="flex flex-col gap-3">
              <div className="flex gap-1.5 flex-wrap">
                <Tag tone="brand">{MUSCLE_LABEL[ex.primary]}</Tag>
                <Tag>{EQUIPMENT_LABEL[ex.equipment]}</Tag>
              </div>
              <ol className="flex flex-col gap-2">
                {ex.instructions.map((s, i) => (
                  <li key={i} className="flex gap-2.5 text-[13px] leading-6 text-fg/90">
                    <span className="h-6 w-6 shrink-0 rounded-lg bg-brand/12 text-brand text-xs font-extrabold flex items-center justify-center tabular">{faNum(i + 1)}</span>
                    {s}
                  </li>
                ))}
              </ol>
              {ex.tip && (
                <p className="text-xs leading-6 bg-info/8 border border-info/25 text-info rounded-xl p-3">
                  نکته: {ex.tip}
                </p>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}