/* نمای بدن — وزن بدن، BMI و اندازه‌های دور بدن */
"use client";

import { useMemo, useState } from "react";
import { Ruler, Scale, TrendingUp } from "lucide-react";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useGym } from "@/lib/store";
import { faDate, isoToday } from "@/lib/jalali";
import { faNum, kgToUnit, unitShort, unitToKg, w } from "@/lib/utils";
import {
  Btn, Card, Empty, Field, Modal, NumStepper, SectionTitle, Stat, Tag, inputCls,
} from "@/components/ui";
import type { Measurements } from "@/lib/types";

const MEASURE_LABEL: Record<keyof Measurements, string> = {
  chest: "دور سینه",
  waist: "دور شکم",
  arm: "دور بازو",
  thigh: "دور ران",
  hips: "دور باسن",
  shoulders: "عرض شانه",
  neck: "دور گردن",
};

const MEASURE_ORDER: (keyof Measurements)[] = ["chest", "waist", "arm", "thigh", "hips", "shoulders", "neck"];

function bmiCategory(bmi: number): { label: string; tone: "info" | "good" | "gold" | "bad" } {
  if (bmi < 18.5) return { label: "کم‌وزن", tone: "info" };
  if (bmi < 25) return { label: "نرمال", tone: "good" };
  if (bmi < 30) return { label: "اضافه‌وزن", tone: "gold" };
  return { label: "چاقی", tone: "bad" };
}

export function BodyView() {
  const bodyLogs = useGym((s) => s.bodyLogs);
  const profile = useGym((s) => s.profile);
  const settings = useGym((s) => s.settings);
  const addBodyLog = useGym((s) => s.addBodyLog);
  const toastIt = useGym((s) => s.toastIt);

  const [open, setOpen] = useState(false);
  const [wInput, setWInput] = useState(75);
  const [measures, setMeasures] = useState<Partial<Record<keyof Measurements, number>>>({});

  const sorted = useMemo(() => [...bodyLogs].sort((a, b) => a.date.localeCompare(b.date)), [bodyLogs]);
  const last = sorted[sorted.length - 1];
  const unitS = unitShort(settings.unit);

  /* BMI */
  const bmi = last && profile.height > 0 ? last.weight / Math.pow(profile.height / 100, 2) : 0;
  const bmiCat = bmi > 0 ? bmiCategory(bmi) : null;

  /* تغییر وزن در ۳۰ روز اخیر */
  const trend = useMemo(() => {
    if (sorted.length < 2) return null;
    const now = new Date(isoToday() + "T12:00:00").getTime();
    let ref = sorted[0];
    for (const b of sorted) {
      if (now - new Date(b.date + "T12:00:00").getTime() <= 30 * 86400000) {
        ref = b;
        break;
      }
    }
    const d = last!.weight - ref.weight;
    return { delta: d, refDate: ref.date };
  }, [sorted, last]);

  const chartData = sorted.map((b) => ({
    label: faDate(b.date),
    value: +kgToUnit(b.weight, settings.unit).toFixed(1),
  }));

  const openModal = () => {
    setWInput(+kgToUnit(last?.weight ?? 75, settings.unit));
    setMeasures({});
    setOpen(true);
  };

  const save = () => {
    const kg = unitToKg(wInput, settings.unit);
    if (kg <= 0 || kg > 400) {
      toastIt("وزن نامعتبر است", "bad");
      return;
    }
    const m: Measurements = {};
    for (const k of MEASURE_ORDER) {
      const v = measures[k];
      if (v && v > 0) m[k] = v;
    }
    addBodyLog({ weight: Math.round(kg * 10) / 10, measurements: Object.keys(m).length ? m : undefined });
    toastIt("وزن و اندازه‌ها ثبت شد");
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted flex items-center gap-1.5">
            <Scale size={13} /> وزن و اندازه‌ها
          </p>
          <h1 className="text-2xl font-extrabold mt-1">بدن</h1>
        </div>
        <Btn variant="primary" onClick={openModal}>
          <TrendingUp size={15} /> ثبت جدید
        </Btn>
      </div>

      {bodyLogs.length === 0 ? (
        <Card>
          <Empty
            icon={<Scale size={26} />}
            title="هنوز وزنی ثبت نشده"
            desc="وزن و اندازه‌های بدن را ثبت کن تا روند تغییرات را ببینی."
            action={<Btn variant="primary" onClick={openModal}>اولین ثبت</Btn>}
          />
        </Card>
      ) : (
        <>
          {/* خلاصه */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <Stat
              label="وزن فعلی"
              value={w(last!.weight, settings.unit)}
              sub={last ? faDate(last.date) : undefined}
              tone="brand" icon={<Scale size={13} />}
            />
            <Stat
              label="BMI"
              value={bmi > 0 ? faNum(bmi, 1) : "—"}
              sub={bmiCat && <Tag tone={bmiCat.tone}>{bmiCat.label}</Tag>}
              tone="info"
            />
            <Stat
              label="تغییر ۳۰ روز"
              value={trend ? `${trend.delta >= 0 ? "+" : "−"}${w(Math.abs(trend.delta), settings.unit)}` : "—"}
              tone={trend ? (trend.delta <= 0 ? "good" : "gold") : "default"}
            />
            <Stat label="تعداد ثبت‌ها" value={faNum(bodyLogs.length)} />
          </div>

          {/* نمودار وزن */}
          {chartData.length >= 2 && (
            <Card title="روند وزن بدن" subtitle={`واحد: ${unitS}`}>
              <div dir="ltr" className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label" tick={{ fill: "var(--muted)", fontSize: 10 }}
                      axisLine={{ stroke: "var(--line)" }} tickLine={false} interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: "var(--muted)", fontSize: 10 }} tickLine={false}
                      axisLine={false} width={40} domain={["dataMin - 2", "dataMax + 2"]}
                      tickFormatter={(v: number) => faNum(v)}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--surface)", border: "1px solid var(--line)",
                        borderRadius: 12, fontSize: 12, direction: "rtl", fontFamily: "inherit",
                      }}
                      labelStyle={{ color: "var(--fg)" }}
                      formatter={(v) => [`${faNum(Number(v))} ${unitS}`, "وزن"]}
                    />
                    <Line type="monotone" dataKey="value" stroke="var(--brand)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--brand)" }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {/* تاریخچه */}
          <SectionTitle>تاریخچه ثبت‌ها</SectionTitle>
          <div className="flex flex-col gap-2">
            {[...sorted].reverse().slice(0, 10).map((b) => (
              <Card key={b.date} pad={false}>
                <div className="flex items-center gap-3 p-3.5 flex-wrap">
                  <div className="h-10 w-10 rounded-xl bg-surface2 border border-line flex items-center justify-center text-muted shrink-0">
                    <Scale size={16} />
                  </div>
                  <div className="flex-1 min-w-[120px]">
                    <p className="text-[13px] font-bold">{faDate(b.date)}</p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {w(b.weight, settings.unit)}
                      {b.measurements && ` · ${faNum(Object.keys(b.measurements).length)} اندازه`}
                    </p>
                  </div>
                  {b.measurements && (
                    <div className="flex gap-1 flex-wrap">
                      {MEASURE_ORDER.filter((k) => b.measurements?.[k]).map((k) => (
                        <Tag key={k}>
                          {MEASURE_LABEL[k]}: {faNum(b.measurements![k]!, 0)}
                        </Tag>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* مودال ثبت */}
      <Modal open={open} onClose={() => setOpen(false)} title="ثبت وزن و اندازه‌ها">
        <div className="flex flex-col gap-4">
          <Field label={`وزن (${unitS})`} hint="قد تو در پروفایل تنظیمات برای محاسبه BMI استفاده می‌شود.">
            <div className="flex justify-center">
              <NumStepper value={wInput} onChange={setWInput} step={settings.unit === "kg" ? 0.5 : 1} min={30} max={unitShort(settings.unit) === "kg" ? 300 : 660} decimals={1} unit={unitS} width="6.5rem" />
            </div>
          </Field>
          <div className="border-t border-line pt-3">
            <p className="text-xs font-bold text-muted mb-2.5 flex items-center gap-1.5">
              <Ruler size={13} /> اندازه‌ها (سانتی‌متر — همه دلخواه)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {MEASURE_ORDER.map((k) => (
                <Field key={k} label={MEASURE_LABEL[k]}>
                  <input
                    type="number" inputMode="numeric" min={0} max={250}
                    value={measures[k] ?? ""}
                    onChange={(e) => {
                      const n = parseFloat(e.target.value);
                      setMeasures((m) => ({ ...m, [k]: Number.isNaN(n) ? undefined : n }));
                    }}
                    placeholder="—" className={inputCls}
                  />
                </Field>
              ))}
            </div>
          </div>
          <Btn variant="primary" size="lg" onClick={save}>ثبت کن</Btn>
        </div>
      </Modal>
    </div>
  );
}
