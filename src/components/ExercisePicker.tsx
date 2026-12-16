/* انتخابگر حرکت — مودال جست‌وجو و فیلتر حرکات */
"use client";

import { useMemo, useState } from "react";
import { Dumbbell, Plus, Search, Check } from "lucide-react";
import { useGym } from "@/lib/store";
import { EQUIPMENT_LABEL, MUSCLE_LABEL } from "@/lib/labels";
import type { Equipment, Muscle } from "@/lib/types";
import { normFa } from "@/lib/utils";
import { Chip, Modal, Tag } from "./ui";

export function ExercisePicker({
  open, onClose, selectedIds, onTogglePick, multi = true, onAdd,
}: {
  open: boolean; onClose: () => void;
  selectedIds?: string[];
  onTogglePick?: (id: string) => void;
  multi?: boolean;
  onAdd?: (id: string) => void;
}) {
  const exercises = useGym((s) => s.exercises);
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState<Muscle | "all">("all");
  const [equip, setEquip] = useState<Equipment | "all">("all");

  const muscles = useMemo(() => [...new Set(exercises.map((e) => e.primary))], [exercises]);
  const equips = useMemo(() => [...new Set(exercises.map((e) => e.equipment))], [exercises]);

  const list = useMemo(() => {
    const nq = normFa(q);
    return exercises.filter((e) => {
      if (muscle !== "all" && e.primary !== muscle) return false;
      if (equip !== "all" && e.equipment !== equip) return false;
      if (!nq) return true;
      return normFa(e.name).includes(nq) || normFa(e.nameEn).includes(nq);
    });
  }, [exercises, q, muscle, equip]);

  return (
    <Modal open={open} onClose={onClose} title="انتخاب حرکت" wide>
      {/* جست‌وجو */}
      <div className="relative mb-3">
        <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="جست‌وجوی حرکت…"
          className="w-full h-10 pr-9 pl-3 bg-surface2 border border-line rounded-xl text-[13px] outline-none focus:border-brand/60"
        />
      </div>
      {/* فیلتر عضله */}
      <div className="flex gap-1.5 flex-wrap mb-1.5">
        <Chip active={muscle === "all"} onClick={() => setMuscle("all")} tone="brand">همه عضله‌ها</Chip>
        {muscles.map((m) => (
          <Chip key={m} active={muscle === m} onClick={() => setMuscle(m)} tone="brand">{MUSCLE_LABEL[m]}</Chip>
        ))}
      </div>
      {/* فیلتر تجهیزات */}
      <div className="flex gap-1.5 flex-wrap mb-4">
        <Chip active={equip === "all"} onClick={() => setEquip("all")}>همه تجهیزات</Chip>
        {equips.map((eq) => (
          <Chip key={eq} active={equip === eq} onClick={() => setEquip(eq)}>{EQUIPMENT_LABEL[eq]}</Chip>
        ))}
      </div>
      {/* فهرست */}
      <div className="flex flex-col gap-1.5">
        {list.length === 0 && <p className="text-sm text-muted text-center py-8">حرکتی پیدا نشد</p>}
        {list.map((e) => {
          const picked = selectedIds?.includes(e.id) ?? false;
          return (
            <button
              key={e.id} type="button"
              onClick={() => (multi ? onTogglePick?.(e.id) : onAdd?.(e.id))}
              className={`w-full text-right flex items-center gap-3 rounded-xl border p-3 transition-all ${
                picked ? "border-brand/50 bg-brand/8" : "border-line bg-surface2/60 hover:border-muted/40"
              }`}
            >
              <div className="h-9 w-9 rounded-lg bg-surface border border-line flex items-center justify-center text-muted shrink-0">
                <Dumbbell size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold truncate">{e.name}</p>
                <p className="text-[11px] text-muted truncate">
                  {MUSCLE_LABEL[e.primary]} · {EQUIPMENT_LABEL[e.equipment]}
                </p>
              </div>
              {multi ? (
                <span
                  className={`h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                    picked ? "bg-brand border-brand text-white" : "border-line text-transparent"
                  }`}
                >
                  <Check size={14} />
                </span>
              ) : (
                <Tag tone="brand"><Plus size={11} /> افزودن</Tag>
              )}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}