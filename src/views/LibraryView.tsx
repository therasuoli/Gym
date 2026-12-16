/* نمای کتابخانه — بانک حرکات با جست‌وجو، فیلتر، راهنمای اجرا و حرکت سفارشی */
"use client";

import { useMemo, useState } from "react";
import { BookOpen, Dumbbell, Info, Plus, Search, Trash2, X } from "lucide-react";
import { useGym } from "@/lib/store";
import { EQUIPMENT_LABEL, EQUIPMENT_ORDER, LEVEL_LABEL, MUSCLE_LABEL } from "@/lib/labels";
import { records, lastSetOf } from "@/lib/stats";
import type { Equipment, Exercise, Muscle } from "@/lib/types";
import { faDate, isoToday } from "@/lib/jalali";
import { faNum, normFa, w } from "@/lib/utils";
import {
  Btn, Card, Chip, Empty, Field, IconBtn, Modal, SectionTitle, Tag, inputCls,
} from "@/components/ui";

const MUSCLES = Object.keys(MUSCLE_LABEL) as Muscle[];

export function LibraryView() {
  const exercises = useGym((s) => s.exercises);
  const sessions = useGym((s) => s.sessions);
  const addCustomExercise = useGym((s) => s.addCustomExercise);
  const deleteCustomExercise = useGym((s) => s.deleteCustomExercise);
  const toastIt = useGym((s) => s.toastIt);

  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState<Muscle | "all">("all");
  const [equip, setEquip] = useState<Equipment | "all">("all");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const recMap = useMemo(() => records(sessions), [sessions]);

  const muscles = useMemo(
    () => MUSCLES.filter((m) => exercises.some((e) => e.primary === m)),
    [exercises]
  );
  const equips = useMemo(
    () => EQUIPMENT_ORDER.filter((eq) => exercises.some((e) => e.equipment === eq)),
    [exercises]
  );

  const list = useMemo(() => {
    const nq = normFa(q);
    return exercises.filter((e) => {
      if (muscle !== "all" && e.primary !== muscle) return false;
      if (equip !== "all" && e.equipment !== equip) return false;
      if (!nq) return true;
      return normFa(e.name).includes(nq) || normFa(e.nameEn).includes(nq);
    });
  }, [exercises, q, muscle, equip]);

  const detail = exercises.find((e) => e.id === detailId) ?? null;
  const detailRec = detail ? recMap.get(detail.id) : undefined;
  const detailLast = detail ? lastSetOf(sessions, detail.id) : null;
  const unit = useGym((s) => s.settings.unit);

  /* فرم حرکت سفارشی */
  const [fName, setFName] = useState("");
  const [fEn, setFEn] = useState("");
  const [fMuscle, setFMuscle] = useState<Muscle>("chest");
  const [fEquip, setFEquip] = useState<Equipment>("barbell");
  const [fLevel, setFLevel] = useState<1 | 2 | 3>(1);

  const saveCustom = () => {
    const name = fName.trim();
    if (!name) {
      toastIt("نام حرکت را بنویس", "bad");
      return;
    }
    addCustomExercise({
      name,
      nameEn: fEn.trim() || name,
      primary: fMuscle,
      muscles: [fMuscle],
      equipment: fEquip,
      level: fLevel,
      instructions: ["حرکت سفارشی خودت است — اجرای آن را طبق تجربه‌ات ثبت کن."],
    });
    toastIt(`«${name}» به کتابخانه اضافه شد`);
    setFName(""); setFEn("");
    setAddOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted flex items-center gap-1.5">
            <BookOpen size={13} /> {faNum(exercises.length)} حرکت در بانک
          </p>
          <h1 className="text-2xl font-extrabold mt-1">کتابخانه حرکات</h1>
        </div>
        <Btn variant="primary" onClick={() => setAddOpen(true)}>
          <Plus size={15} /> حرکت سفارشی
        </Btn>
      </div>

      {/* جست‌وجو */}
      <div className="relative">
        <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="جست‌وجو در نام فارسی یا انگلیسی…"
          className="w-full h-10 pr-9 pl-3 bg-surface border border-line rounded-xl text-[13px] outline-none focus:border-brand/60"
        />
      </div>

      {/* فیلترها */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-1.5 flex-wrap">
          <Chip active={muscle === "all"} onClick={() => setMuscle("all")} tone="brand">همه عضله‌ها</Chip>
          {muscles.map((m) => (
            <Chip key={m} active={muscle === m} onClick={() => setMuscle(m)} tone="brand">
              {MUSCLE_LABEL[m]}
            </Chip>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <Chip active={equip === "all"} onClick={() => setEquip("all")}>همه تجهیزات</Chip>
          {equips.map((eq) => (
            <Chip key={eq} active={equip === eq} onClick={() => setEquip(eq)}>
              {EQUIPMENT_LABEL[eq]}
            </Chip>
          ))}
        </div>
      </div>

      {/* فهرست */}
      {list.length === 0 ? (
        <Card>
          <Empty icon={<Search size={24} />} title="حرکتی پیدا نشد" desc="فیلترها را عوض کن یا عبارت دیگری جست‌وجو کن." />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {list.map((e) => {
            const rec = recMap.get(e.id);
            return (
              <button
                key={e.id} type="button" onClick={() => setDetailId(e.id)}
                className="text-right flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 hover:border-muted/40 transition-colors active:scale-[0.99]"
              >
                <div className="h-11 w-11 rounded-xl bg-surface2 border border-line flex items-center justify-center text-muted shrink-0">
                  <Dumbbell size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold truncate flex items-center gap-1.5">
                    {e.name}
                    {e.custom && <Tag tone="info">سفارشی</Tag>}
                  </p>
                  <p className="text-[11px] text-muted truncate mt-0.5">
                    {MUSCLE_LABEL[e.primary]} · {EQUIPMENT_LABEL[e.equipment]} · {LEVEL_LABEL[e.level]}
                  </p>
                </div>
                {rec && (
                  <div className="text-left shrink-0">
                    <p className="text-[12px] font-extrabold tabular text-gold">{w(rec.bestSet?.weight ?? 0, unit)}</p>
                    <p className="text-[10px] text-muted">بهترین</p>
                  </div>
                )}
                <Info size={15} className="text-muted/60 shrink-0" />
              </button>
            );
          })}
        </div>
      )}

      {/* جزئیات حرکت */}
      <Modal open={!!detail} onClose={() => setDetailId(null)} title={detail?.name ?? ""}>
        {detail && (
          <div className="flex flex-col gap-4">
            <div className="flex gap-1.5 flex-wrap">
              <Tag tone="brand">{MUSCLE_LABEL[detail.primary]}</Tag>
              <Tag>{EQUIPMENT_LABEL[detail.equipment]}</Tag>
              <Tag tone="gold">{LEVEL_LABEL[detail.level]}</Tag>
              <span className="text-[11px] text-muted self-center" dir="ltr">{detail.nameEn}</span>
            </div>

            {(detailRec || detailLast) && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-gold/30 bg-gold/8 p-3">
                  <p className="text-[11px] text-gold font-bold">بهترین رکورد (۱RM تخمینی)</p>
                  <p className="text-sm font-extrabold tabular mt-1">
                    {detailRec ? w(detailRec.bestE1rm, unit) : "—"}
                  </p>
                  {detailRec?.bestSet && (
                    <p className="text-[10px] text-muted mt-0.5">
                      {w(detailRec.bestSet.weight, unit)} × {faNum(detailRec.bestSet.reps)} · {faDate(detailRec.bestSet.date)}
                    </p>
                  )}
                </div>
                <div className="rounded-xl border border-info/30 bg-info/8 p-3">
                  <p className="text-[11px] text-info font-bold">آخرین اجرا</p>
                  <p className="text-sm font-extrabold tabular mt-1">
                    {detailLast ? `${w(detailLast.weight, unit)} × ${faNum(detailLast.reps)}` : "—"}
                  </p>
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-bold text-muted mb-2">اجرای گام‌به‌گام</p>
              <ol className="flex flex-col gap-2">
                {detail.instructions.map((s, i) => (
                  <li key={i} className="flex gap-2.5 text-[13px] leading-6 text-fg/90">
                    <span className="h-6 w-6 shrink-0 rounded-lg bg-brand/12 text-brand text-xs font-extrabold flex items-center justify-center tabular">
                      {faNum(i + 1)}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>

            {detail.tip && (
              <p className="text-xs leading-6 bg-info/8 border border-info/25 text-info rounded-xl p-3">
                نکته: {detail.tip}
              </p>
            )}

            {detail.custom && (
              <Btn
                variant="danger" size="sm" className="self-start"
                onClick={() => {
                  deleteCustomExercise(detail.id);
                  setDetailId(null);
                  toastIt("حرکت سفارشی حذف شد", "info");
                }}
              >
                <Trash2 size={14} /> حذف حرکت سفارشی
              </Btn>
            )}
          </div>
        )}
      </Modal>

      {/* افزودن حرکت سفارشی */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="حرکت سفارشی جدید">
        <div className="flex flex-col gap-3.5">
          <Field label="نام حرکت *">
            <input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="مثلاً پرس بالاسینه دستگاه" className={inputCls} />
          </Field>
          <Field label="نام انگلیسی (دلخواه)">
            <input value={fEn} onChange={(e) => setFEn(e.target.value)} placeholder="Machine Incline Press" className={inputCls} dir="ltr" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="عضله اصلی">
              <select value={fMuscle} onChange={(e) => setFMuscle(e.target.value as Muscle)} className={inputCls}>
                {MUSCLES.map((m) => (
                  <option key={m} value={m}>{MUSCLE_LABEL[m]}</option>
                ))}
              </select>
            </Field>
            <Field label="تجهیزات">
              <select value={fEquip} onChange={(e) => setFEquip(e.target.value as Equipment)} className={inputCls}>
                {EQUIPMENT_ORDER.map((eq) => (
                  <option key={eq} value={eq}>{EQUIPMENT_LABEL[eq]}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="سطح">
            <div className="flex gap-1.5">
              {([1, 2, 3] as const).map((lv) => (
                <Chip key={lv} active={fLevel === lv} onClick={() => setFLevel(lv)} tone="brand">
                  {LEVEL_LABEL[lv]}
                </Chip>
              ))}
            </div>
          </Field>
          <Btn variant="primary" size="lg" onClick={saveCustom} className="mt-1">
            <Plus size={16} /> افزودن به کتابخانه
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
