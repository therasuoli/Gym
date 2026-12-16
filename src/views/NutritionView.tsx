/* نمای تغذیه — ثبت غذاهای روزانه، کالری و ماکروها، آب و اهداف */
"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft, ChevronRight, Droplets, Plus, Trash2, UtensilsCrossed, X,
} from "lucide-react";
import { useGym } from "@/lib/store";
import { FOODS } from "@/lib/data/foods";
import { MEAL_LABEL, MEAL_ORDER, perFactor, perLabel } from "@/lib/labels";
import { isoAddDays, isoToday, faDate, faWeekday } from "@/lib/jalali";
import { faNum, pct } from "@/lib/utils";
import type { Food, MealKey } from "@/lib/types";
import {
  Bar, Btn, Card, Chip, Empty, Field, IconBtn, Modal, NumStepper, Ring, SectionTitle, Tag, inputCls,
} from "@/components/ui";

const WATER_GOAL = 8;

export function NutritionView() {
  const nutrition = useGym((s) => s.nutrition);
  const customFoods = useGym((s) => s.customFoods);
  const settings = useGym((s) => s.settings);
  const logFood = useGym((s) => s.logFood);
  const removeFood = useGym((s) => s.removeFood);
  const setWater = useGym((s) => s.setWater);
  const addCustomFood = useGym((s) => s.addCustomFood);
  const toastIt = useGym((s) => s.toastIt);

  const [date, setDate] = useState(isoToday());
  const [open, setOpen] = useState(false);
  const [pickedFood, setPickedFood] = useState<Food | null>(null);
  const [qty, setQty] = useState(100);
  const [meal, setMeal] = useState<MealKey>("breakfast");
  const [q, setQ] = useState("");
  const [customOpen, setCustomOpen] = useState(false);

  /* فرم غذای سفارشی */
  const [cfName, setCfName] = useState("");
  const [cfKcal, setCfKcal] = useState(200);
  const [cfP, setCfP] = useState(10);
  const [cfC, setCfC] = useState(20);
  const [cfF, setCfF] = useState(8);
  const [cfPer, setCfPer] = useState<"100g" | "1pc">("100g");

  const allFoods = useMemo(() => [...FOODS, ...customFoods], [customFoods]);
  const foodMap = useMemo(() => new Map(allFoods.map((f) => [f.id, f])), [allFoods]);

  const day = nutrition[date] ?? { foods: [], water: 0 };
  const todayIso = isoToday();
  const isToday = date === todayIso;

  const totalsRow = useMemo(() => {
    let kcal = 0, p = 0, c = 0, f = 0;
    for (const e of day.foods) {
      const food = foodMap.get(e.foodId);
      if (!food) continue;
      const k = perFactor(food.per, e.grams);
      kcal += food.kcal * k;
      p += food.protein * k;
      c += food.carbs * k;
      f += food.fat * k;
    }
    return { kcal: Math.round(kcal), p: Math.round(p), c: Math.round(c), f: Math.round(f) };
  }, [day, foodMap]);

  const filtered = useMemo(() => {
    const nq = q.trim().toLowerCase();
    const base = nq ? allFoods.filter((x) => x.name.toLowerCase().includes(nq)) : allFoods;
    return base;
  }, [allFoods, q]);

  /* وعده پیشنهادی بر اساس ساعت روز */
  const nextMeal = (): MealKey => {
    const h = new Date().getHours();
    if (h < 10) return "breakfast";
    if (h < 15) return "lunch";
    if (h < 20) return "snack";
    return "dinner";
  };

  const openFood = (food: Food) => {
    setPickedFood(food);
    setQty(food.per === "100g" ? 100 : 1);
    setMeal(nextMeal());
  };

  const confirmAdd = () => {
    if (!pickedFood) return;
    logFood(date, pickedFood.id, qty, meal);
    toastIt(`${pickedFood.name} به ${MEAL_LABEL[meal]} اضافه شد`);
    setPickedFood(null);
    setOpen(false);
    setQ("");
  };

  const shiftDay = (n: number) => {
    const next = isoAddDays(date, n);
    if (new Date(next + "T12:00:00").getTime() > Date.now() + 86400000) return;
    setDate(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted flex items-center gap-1.5">
            <UtensilsCrossed size={13} /> کالری و ماکروها
          </p>
          <h1 className="text-2xl font-extrabold mt-1">تغذیه</h1>
        </div>
        <Btn variant="primary" onClick={() => { setOpen(true); setPickedFood(null); }}>
          <Plus size={15} /> افزودن غذا
        </Btn>
      </div>

      {/* ناوبری تاریخ */}
      <div className="flex items-center gap-2">
        <Btn variant="soft" size="sm" onClick={() => shiftDay(-1)}>
          <ChevronRight size={14} /> روز قبل
        </Btn>
        <div className="flex-1 text-center">
          <p className="text-[13px] font-extrabold">{faDate(date)}</p>
          <p className="text-[10px] text-muted">{faWeekday(date)}{isToday ? " — امروز" : ""}</p>
        </div>
        <Btn variant="soft" size="sm" disabled={isToday} onClick={() => shiftDay(1)}>
          روز بعد <ChevronLeft size={14} />
        </Btn>
      </div>

      {/* حلقه کالری و ماکروها */}
      <Card>
        <div className="flex items-center gap-6 flex-wrap justify-center sm:justify-start">
          <Ring value={pct(totalsRow.kcal, settings.kcalGoal)} size={128} stroke={11}>
            <span className="text-2xl font-extrabold tabular leading-none">{faNum(totalsRow.kcal)}</span>
            <span className="text-[10px] text-muted mt-1">از {faNum(settings.kcalGoal)} کالری</span>
          </Ring>
          <div className="flex-1 min-w-[230px] flex flex-col gap-3">
            {[
              { label: "پروتئین", v: totalsRow.p, goal: settings.proteinGoal, color: "var(--info)" },
              { label: "کربوهیدرات", v: totalsRow.c, goal: settings.carbsGoal, color: "var(--good)" },
              { label: "چربی", v: totalsRow.f, goal: settings.fatGoal, color: "var(--gold)" },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex items-center justify-between text-[12px] mb-1.5">
                  <span className="font-bold">{m.label}</span>
                  <span className="text-muted tabular">{faNum(m.v)} / {faNum(m.goal)} گرم</span>
                </div>
                <Bar value={m.goal ? m.v / m.goal : 0} color={m.color} height={8} />
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* آب */}
      <Card title="آب روزانه" subtitle={`هدف: ${faNum(WATER_GOAL)} لیوان ۲۵۰ میلی‌لیتری`}>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-1.5 flex-1 min-w-[220px] flex-wrap">
            {Array.from({ length: WATER_GOAL }, (_, i) => (
              <span
                key={i}
                className={`h-8 w-6 rounded-lg flex items-end justify-center pb-1 transition-colors ${
                  i < day.water ? "bg-info/25 text-info" : "bg-surface2 text-muted/40"
                }`}
                title={i < day.water ? "پر" : "خالی"}
              >
                <Droplets size={14} />
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-extrabold tabular text-info">{faNum(day.water)}</span>
            <span className="text-[11px] text-muted">لیوان</span>
            <IconBtn title="یک لیوان کمتر" onClick={() => setWater(date, day.water - 1)} className="border border-line">
              <Trash2 size={14} />
            </IconBtn>
            <Btn variant="outline" size="sm" onClick={() => setWater(date, day.water + 1)}>
              <Plus size={13} /> لیوان
            </Btn>
          </div>
        </div>
      </Card>

      {/* وعده‌ها */}
      {MEAL_ORDER.map((mk) => {
        const entries = day.foods.filter((e) => e.meal === mk);
        const mealKcal = entries.reduce((a, e) => {
          const food = foodMap.get(e.foodId);
          return food ? a + food.kcal * perFactor(food.per, e.grams) : a;
        }, 0);
        return (
          <Card
            key={mk}
            title={MEAL_LABEL[mk]}
            subtitle={entries.length ? `${faNum(entries.length)} مورد · ${faNum(Math.round(mealKcal))} کالری` : "خالی"}
            action={
              <Btn variant="ghost" size="sm" onClick={() => { setOpen(true); setPickedFood(null); setMeal(mk); setQ(""); }}>
                <Plus size={14} /> افزودن
              </Btn>
            }
          >
            {entries.length === 0 ? (
              <p className="text-xs text-muted py-1">برای این وعده چیزی ثبت نشده است.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {entries.map((e) => {
                  const food = foodMap.get(e.foodId);
                  const k = food ? perFactor(food.per, e.grams) : 0;
                  return (
                    <div key={e.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface2/50 p-2.5">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold truncate">{food?.name ?? e.foodId}</p>
                        <p className="text-[11px] text-muted mt-0.5">
                          {faNum(e.grams)}{food?.per === "100g" ? " گرم" : " عدد"}
                          {food && <span dir="ltr"> · {faNum(Math.round(food.kcal * k))} kcal</span>}
                        </p>
                      </div>
                      {food && (
                        <div className="flex gap-1 shrink-0">
                          <Tag tone="info">پ {faNum(Math.round(food.protein * k))}</Tag>
                          <Tag tone="good">ک {faNum(Math.round(food.carbs * k))}</Tag>
                          <Tag tone="gold">چ {faNum(Math.round(food.fat * k))}</Tag>
                        </div>
                      )}
                      <IconBtn tone="danger" title="حذف" onClick={() => removeFood(date, e.id)}>
                        <Trash2 size={14} />
                      </IconBtn>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}

      {/* مودال انتخاب غذا */}
      <Modal open={open} onClose={() => { setOpen(false); setPickedFood(null); }} title={pickedFood ? pickedFood.name : "افزودن غذا"} wide={!pickedFood}>
        {!pickedFood ? (
          <div>
            <div className="relative mb-3">
              <input
                value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="جست‌وجوی غذا…" className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 max-h-[46dvh] overflow-y-auto">
              {filtered.map((f) => (
                <button
                  key={f.id} type="button" onClick={() => openFood(f)}
                  className="w-full text-right flex items-center gap-3 rounded-xl border border-line bg-surface2/50 p-3 hover:border-brand/40 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold truncate">
                      {f.name}
                      {f.custom && <Tag tone="info">سفارشی</Tag>}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      در هر {perLabel(f.per)}: {faNum(f.kcal)} کالری · پ {faNum(f.protein)} · ک {faNum(f.carbs)} · چ {faNum(f.fat)}
                    </p>
                  </div>
                  <Plus size={15} className="text-brand shrink-0" />
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-sm text-muted text-center py-6">غذا پیدا نشد — می‌توانی سفارشی بسازی.</p>
              )}
            </div>
            <Btn variant="soft" className="w-full mt-3" onClick={() => setCustomOpen(true)}>
              <Plus size={14} /> غذای سفارشی جدید
            </Btn>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-line bg-surface2/50 p-3 text-[12px] text-muted leading-6">
              در هر {perLabel(pickedFood.per)}: {faNum(pickedFood.kcal)} کالری · پروتئین {faNum(pickedFood.protein)} · کربوهیدرات {faNum(pickedFood.carbs)} · چربی {faNum(pickedFood.fat)}
            </div>
            <Field label={pickedFood.per === "100g" ? "مقدار (گرم)" : "تعداد"}>
              <div className="flex justify-center">
                <NumStepper
                  value={qty}
                  onChange={(v) => setQty(Math.max(1, Math.round(v)))}
                  step={pickedFood.per === "100g" ? 10 : 1}
                  min={1} max={pickedFood.per === "100g" ? 2000 : 20}
                  unit={pickedFood.per === "100g" ? "گرم" : "عدد"} width="6rem"
                />
              </div>
            </Field>
            <Field label="وعده">
              <div className="flex gap-1.5 flex-wrap">
                {MEAL_ORDER.map((mk) => (
                  <Chip key={mk} active={meal === mk} onClick={() => setMeal(mk)} tone="brand">
                    {MEAL_LABEL[mk]}
                  </Chip>
                ))}
              </div>
            </Field>
            {/* پیش‌نمایش کالری */}
            <p className="text-center text-[13px] font-bold text-brand">
              {faNum(Math.round(pickedFood.kcal * perFactor(pickedFood.per, qty)))} کالری
            </p>
            <div className="flex gap-2">
              <Btn variant="soft" size="lg" className="flex-1" onClick={() => setPickedFood(null)}>بازگشت</Btn>
              <Btn variant="primary" size="lg" className="flex-1" onClick={confirmAdd}>افزودن</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* غذای سفارشی */}
      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="غذای سفارشی جدید">
        <div className="flex flex-col gap-3.5">
          <Field label="نام غذا *">
            <input value={cfName} onChange={(e) => setCfName(e.target.value)} placeholder="مثلاً خورش قورمه‌سبزی" className={inputCls} />
          </Field>
          <Field label="مبنا">
            <div className="flex gap-1.5">
              <Chip active={cfPer === "100g"} onClick={() => setCfPer("100g")} tone="brand">۱۰۰ گرم</Chip>
              <Chip active={cfPer === "1pc"} onClick={() => setCfPer("1pc")} tone="brand">۱ عدد</Chip>
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="کالری">
              <NumStepper value={cfKcal} onChange={setCfKcal} step={10} min={0} max={2000} width="5rem" />
            </Field>
            <Field label="پروتئین (گرم)">
              <NumStepper value={cfP} onChange={setCfP} step={1} min={0} max={200} width="5rem" />
            </Field>
            <Field label="کربوهیدرات (گرم)">
              <NumStepper value={cfC} onChange={setCfC} step={1} min={0} max={300} width="5rem" />
            </Field>
            <Field label="چربی (گرم)">
              <NumStepper value={cfF} onChange={setCfF} step={1} min={0} max={200} width="5rem" />
            </Field>
          </div>
          <Btn
            variant="primary" size="lg"
            onClick={() => {
              const name = cfName.trim();
              if (!name) {
                toastIt("نام غذا را بنویس", "bad");
                return;
              }
              addCustomFood({ name, kcal: cfKcal, protein: cfP, carbs: cfC, fat: cfF, per: cfPer });
              toastIt(`«${name}» به بانک غذاها اضافه شد`);
              setCfName("");
              setCustomOpen(false);
            }}
          >
            <Plus size={16} /> افزودن
          </Btn>
        </div>
      </Modal>

      {day.foods.length === 0 && !open && (
        <Card>
          <Empty
            icon={<UtensilsCrossed size={24} />}
            title="امروز چیزی ثبت نشده"
            desc="غذاها را اضافه کن تا کالری و ماکروها محاسبه شوند."
          />
        </Card>
      )}
    </div>
  );
}
