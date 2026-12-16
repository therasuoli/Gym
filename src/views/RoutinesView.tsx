/* نمای برنامه‌ها — برنامه‌های من، قالب‌های آماده و ساخت برنامه هفتگی */
"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ClipboardList, Layers, Pencil, Play, Plus, Trash2, X } from "lucide-react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { ExercisePicker } from "@/components/ExercisePicker";
import { TEMPLATE_ROUTINES } from "@/lib/data/routines";
import type { RoutineDay } from "@/lib/types";
import { faNum } from "@/lib/utils";
import {
  Btn, Card, Chip, Empty, Field, IconBtn, Modal, SectionTitle, Tag, inputCls,
} from "@/components/ui";

interface Draft {
  id?: string;
  name: string;
  tag: string;
  desc: string;
  days: RoutineDay[];
}

const emptyDraft = (): Draft => ({
  name: "", tag: "", desc: "",
  days: [{ name: "روز ۱", exerciseIds: [] }],
});

export function RoutinesView() {
  const routines = useGym((s) => s.routines);
  const exercises = useGym((s) => s.exercises);
  const sessions = useGym((s) => s.sessions);
  const addRoutine = useGym((s) => s.addRoutine);
  const updateRoutine = useGym((s) => s.updateRoutine);
  const deleteRoutine = useGym((s) => s.deleteRoutine);
  const startSession = useGym((s) => s.startSession);
  const toastIt = useGym((s) => s.toastIt);
  const goto = useNav((s) => s.goto);

  const exMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  /* ویرایشگر */
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pickDay, setPickDay] = useState<number | null>(null);
  /* حذف با تأیید */
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const nextDayIndex = (r: { id: string; days: RoutineDay[] }) => {
    const done = sessions.filter((s) => s.routineId === r.id).length;
    return r.days.length ? done % r.days.length : 0;
  };

  const startDay = (r: { id: string }, day: RoutineDay) => {
    if (day.exerciseIds.length === 0) {
      toastIt("این روز خالی است — اول حرکت اضافه کن", "bad");
      return;
    }
    startSession(day.exerciseIds, day.name, r.id);
    goto("train");
  };

  const saveDraft = () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) {
      toastIt("نام برنامه را بنویس", "bad");
      return;
    }
    const days = draft.days
      .map((d) => ({ ...d, name: d.name.trim() || "بدون نام" }))
      .filter((d) => d.exerciseIds.length > 0);
    if (days.length === 0) {
      toastIt("هر روز حداقل یک حرکت لازم دارد", "bad");
      return;
    }
    if (draft.id) {
      updateRoutine(draft.id, { name, tag: draft.tag.trim() || undefined, desc: draft.desc.trim() || undefined, days });
      toastIt("برنامه به‌روزرسانی شد");
    } else {
      addRoutine({ name, tag: draft.tag.trim() || undefined, desc: draft.desc.trim() || undefined, days });
      toastIt(`برنامه «${name}» ساخته شد`);
    }
    setDraft(null);
  };

  const togglePick = (id: string) => {
    if (!draft || pickDay == null) return;
    const days = draft.days.map((d, i) =>
      i === pickDay
        ? { ...d, exerciseIds: d.exerciseIds.includes(id) ? d.exerciseIds.filter((x) => x !== id) : [...d.exerciseIds, id] }
        : d
    );
    setDraft({ ...draft, days });
  };

  const validDraft = draft && draft.name.trim().length > 0 && draft.days.some((d) => d.exerciseIds.length > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted flex items-center gap-1.5">
            <ClipboardList size={13} /> برنامه‌های تمرینی هفتگی
          </p>
          <h1 className="text-2xl font-extrabold mt-1">برنامه‌ها</h1>
        </div>
        <Btn variant="primary" onClick={() => setDraft(emptyDraft())}>
          <Plus size={15} /> برنامه جدید
        </Btn>
      </div>

      {/* برنامه‌های من */}
      <SectionTitle>برنامه‌های من</SectionTitle>
      {routines.length === 0 ? (
        <Card>
          <Empty
            icon={<Layers size={26} />}
            title="هنوز برنامه‌ای نساخته‌ای"
            desc="یک قالب آماده اضافه کن یا برنامه دلخواه خودت را بساز."
            action={<Btn variant="primary" onClick={() => setDraft(emptyDraft())}><Plus size={15} /> برنامه جدید</Btn>}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {routines.map((r) => {
            const ni = nextDayIndex(r);
            const next = r.days[ni];
            return (
              <Card key={r.id} pad={false}>
                <div className="p-4 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-[15px]">{r.name}</h3>
                    {r.tag && <Tag tone="brand">{r.tag}</Tag>}
                    <span className="text-[11px] text-muted">{faNum(r.days.length)} روز</span>
                  </div>
                  {r.desc && <p className="text-xs text-muted mt-1 leading-5">{r.desc}</p>}
                </div>

                {next && (
                  <div className="mx-4 mb-3 rounded-xl border border-brand/35 bg-brand/8 p-3 flex items-center gap-3 flex-wrap">
                    <div className="flex-1 min-w-[180px]">
                      <p className="text-[10px] text-brand font-bold">روز بعدی</p>
                      <p className="text-[13px] font-bold mt-0.5">{next.name}</p>
                      <div className="flex gap-1 flex-wrap mt-1.5">
                        {next.exerciseIds.slice(0, 4).map((id) => (
                          <Tag key={id}>{exMap.get(id)?.name ?? id}</Tag>
                        ))}
                        {next.exerciseIds.length > 4 && <Tag>+{faNum(next.exerciseIds.length - 4)}</Tag>}
                      </div>
                    </div>
                    <Btn variant="primary" onClick={() => startDay(r, next)}>
                      <Play size={15} /> شروع
                    </Btn>
                  </div>
                )}

                <div className="px-4 pb-4 flex flex-col gap-1.5">
                  {r.days.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-xl border border-line bg-surface2/50 p-2.5">
                      <button
                        type="button" onClick={() => startDay(r, d)} title="شروع این روز"
                        className="h-8 w-8 shrink-0 rounded-lg bg-surface border border-line text-muted hover:text-brand hover:border-brand/40 flex items-center justify-center transition-colors"
                      >
                        <Play size={13} />
                      </button>
                      <span className="text-[12px] font-bold truncate flex-1 min-w-0">
                        {i === ni && <span className="text-brand">● </span>}
                        {d.name}
                      </span>
                      <span className="text-[11px] text-muted shrink-0">{faNum(d.exerciseIds.length)} حرکت</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 px-4 pb-4">
                  <Btn variant="soft" size="sm" onClick={() => setDraft({ id: r.id, name: r.name, tag: r.tag ?? "", desc: r.desc ?? "", days: r.days.map((d) => ({ ...d, exerciseIds: [...d.exerciseIds] })) })}>
                    <Pencil size={13} /> ویرایش
                  </Btn>
                  <Btn variant="danger" size="sm" onClick={() => setConfirmId(r.id)}>
                    <Trash2 size={13} /> حذف
                  </Btn>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* قالب‌های آماده */}
      <SectionTitle>قالب‌های آماده</SectionTitle>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {TEMPLATE_ROUTINES.map((t) => (
          <Card key={t.id}>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-[14px]">{t.name}</h3>
              {t.tag && <Tag tone="info">{t.tag}</Tag>}
            </div>
            <p className="text-xs text-muted mt-1.5 leading-5">{t.desc}</p>
            <p className="text-[11px] text-muted mt-2">{faNum(t.days.length)} روز · {faNum(t.days.reduce((a, d) => a + d.exerciseIds.length, 0))} حرکت</p>
            <Btn
              variant="outline" size="sm" className="mt-3"
              onClick={() => {
                addRoutine({
                  name: t.name, desc: t.desc, tag: t.tag,
                  days: t.days.map((d) => ({ name: d.name, exerciseIds: d.exerciseIds.filter((id) => exMap.has(id)) })),
                });
                toastIt(`«${t.name}» به برنامه‌های تو اضافه شد`);
              }}
            >
              <Plus size={13} /> افزودن به برنامه‌های من
            </Btn>
          </Card>
        ))}
      </div>

      {/* ویرایشگر برنامه */}
      <Modal
        open={!!draft} onClose={() => setDraft(null)} wide
        title={draft?.id ? "ویرایش برنامه" : "برنامه جدید"}
      >
        {draft && (
          <div className="flex flex-col gap-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="نام برنامه *">
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="مثلاً برنامه تابستان" className={inputCls} />
              </Field>
              <Field label="برچسب (دلخواه)">
                <input value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} placeholder="عضله‌سازی، قدرتی…" className={inputCls} />
              </Field>
            </div>
            <Field label="توضیح (دلخواه)">
              <input value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} placeholder="هدف و توضیح کوتاه برنامه" className={inputCls} />
            </Field>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-muted">روزها ({faNum(draft.days.length)})</p>
                {draft.days.length < 7 && (
                  <Btn
                    variant="ghost" size="sm"
                    onClick={() => setDraft({ ...draft, days: [...draft.days, { name: `روز ${faNum(draft.days.length + 1)}`, exerciseIds: [] }] })}
                  >
                    <Plus size={13} /> روز جدید
                  </Btn>
                )}
              </div>
              <div className="flex flex-col gap-2">
                {draft.days.map((d, i) => (
                  <div key={i} className="rounded-xl border border-line bg-surface2/50 p-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={d.name}
                        onChange={(e) => setDraft({ ...draft, days: draft.days.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                        className="flex-1 min-w-0 h-9 px-2.5 bg-surface border border-line rounded-lg text-[12px] font-bold outline-none focus:border-brand/60"
                      />
                      {draft.days.length > 1 && (
                        <IconBtn tone="danger" title="حذف روز" onClick={() => setDraft({ ...draft, days: draft.days.filter((_, j) => j !== i) })}>
                          <X size={15} />
                        </IconBtn>
                      )}
                    </div>
                    <div className="flex gap-1.5 flex-wrap mt-2.5">
                      {d.exerciseIds.length === 0 && <span className="text-[11px] text-muted">حرکتی انتخاب نشده</span>}
                      {d.exerciseIds.map((id) => (
                        <Chip
                          key={id} active tone="brand"
                          onClick={() => setDraft({ ...draft, days: draft.days.map((x, j) => (j === i ? { ...x, exerciseIds: x.exerciseIds.filter((y) => y !== id) } : x)) })}
                        >
                          {exMap.get(id)?.name ?? id} <X size={10} />
                        </Chip>
                      ))}
                    </div>
                    <Btn variant="soft" size="sm" className="mt-2.5" onClick={() => setPickDay(i)}>
                      <Plus size={13} /> انتخاب حرکات
                    </Btn>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Btn variant="soft" size="lg" className="flex-1" onClick={() => setDraft(null)}>انصراف</Btn>
              <Btn variant="primary" size="lg" className="flex-1" disabled={!validDraft} onClick={saveDraft}>
                {draft.id ? "ذخیره تغییرات" : "ساخت برنامه"}
              </Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* انتخاب حرکات برای روز */}
      {draft && pickDay != null && (
        <ExercisePicker
          open onClose={() => setPickDay(null)}
          selectedIds={draft.days[pickDay]?.exerciseIds ?? []}
          onTogglePick={togglePick}
        />
      )}

      {/* تأیید حذف */}
      <Modal open={!!confirmId} onClose={() => setConfirmId(null)} title="حذف برنامه؟">
        <p className="text-sm text-muted leading-6">
          برنامه از فهرست تو حذف می‌شود؛ جلساتی که با آن ثبت شده در تاریخچه باقی می‌مانند.
        </p>
        <div className="flex gap-2 mt-4">
          <Btn variant="soft" className="flex-1" onClick={() => setConfirmId(null)}>بازگشت</Btn>
          <Btn
            variant="danger" className="flex-1"
            onClick={() => {
              if (confirmId) deleteRoutine(confirmId);
              setConfirmId(null);
              toastIt("برنامه حذف شد", "info");
            }}
          >
            بله، حذف کن
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
