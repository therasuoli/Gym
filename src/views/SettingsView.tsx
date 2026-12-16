/* نمای تنظیمات — پروفایل، واحد، ظاهر، تایمر استراحت، اهداف و مدیریت داده */
"use client";

import { useRef, useState } from "react";
import {
  Database, Download, Info, RotateCcw, Scale, Timer, Target, Upload, User,
} from "lucide-react";
import { useGym } from "@/lib/store";
import { downloadText, faNum } from "@/lib/utils";
import {
  Btn, Card, Field, Modal, NumStepper, SectionTitle, Segmented, inputCls,
} from "@/components/ui";

export function SettingsView() {
  const settings = useGym((s) => s.settings);
  const profile = useGym((s) => s.profile);
  const setSettings = useGym((s) => s.setSettings);
  const setProfile = useGym((s) => s.setProfile);
  const resetAll = useGym((s) => s.resetAll);
  const importData = useGym((s) => s.importData);
  const toastIt = useGym((s) => s.toastIt);

  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDemo, setConfirmDemo] = useState(false);

  /* خروجی پشتیبان */
  const doExport = () => {
    const s = useGym.getState();
    const dump = {
      app: "gym",
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: s.profile,
      settings: s.settings,
      exercises: s.exercises.filter((e) => e.custom),
      customFoods: s.customFoods,
      routines: s.routines.filter((r) => !r.template),
      sessions: s.sessions,
      bodyLogs: s.bodyLogs,
      nutrition: s.nutrition,
    };
    downloadText(`gym-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(dump, null, 2));
    toastIt("فایل پشتیبان دانلود شد");
  };

  /* درون‌ریزی */
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const text = await f.text();
      const ok = importData(JSON.parse(text));
      if (ok) toastIt("داده‌ها با موفقیت بازگردانده شد");
      else toastIt("فایل پشتیبان معتبر نیست", "bad");
    } catch {
      toastIt("خواندن فایل ناموفق بود", "bad");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs text-muted flex items-center gap-1.5">
          <Info size={13} /> شخصی‌سازی و مدیریت داده
        </p>
        <h1 className="text-2xl font-extrabold mt-1">تنظیمات</h1>
      </div>

      {/* پروفایل */}
      <Card title="پروفایل" action={<User size={16} className="text-muted" />}>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Field label="نام">
            <input
              value={profile.name} onChange={(e) => setProfile({ name: e.target.value })}
              placeholder="اسمت چیست؟" className={inputCls} maxLength={24}
            />
          </Field>
          <Field label="جنسیت">
            <Segmented
              value={profile.gender ?? "male"}
              onChange={(v) => setProfile({ gender: v })}
              options={[{ value: "male", label: "مرد" }, { value: "female", label: "زن" }]}
            />
          </Field>
          <Field label="قد (سانتی‌متر)">
            <div className="flex justify-start">
              <NumStepper value={profile.height} onChange={(v) => setProfile({ height: Math.round(v) })} step={1} min={100} max={230} unit="cm" />
            </div>
          </Field>
          <Field label="سال تولد (شمسی)">
            <div className="flex justify-start">
              <NumStepper value={profile.birthYear ?? 1375} onChange={(v) => setProfile({ birthYear: Math.round(v) })} step={1} min={1300} max={1410} />
            </div>
          </Field>
        </div>
      </Card>

      {/* تمرین */}
      <Card title="تمرین" action={<Scale size={16} className="text-muted" />}>
        <div className="grid sm:grid-cols-2 gap-3.5">
          <Field label="واحد وزن">
            <Segmented
              value={settings.unit} onChange={(v) => setSettings({ unit: v })}
              options={[{ value: "kg", label: "کیلوگرم" }, { value: "lb", label: "پوند" }]}
            />
          </Field>
          <Field label="پوسته">
            <Segmented
              value={settings.theme} onChange={(v) => setSettings({ theme: v })}
              options={[{ value: "dark", label: "تیره" }, { value: "light", label: "روشن" }]}
            />
          </Field>
          <Field label="تایمر استراحت پیش‌فرض (ثانیه)" hint="بعد از ثبت هر ست به‌طور خودکار شروع می‌شود.">
            <div className="flex justify-start">
              <NumStepper value={settings.restSeconds} onChange={(v) => setSettings({ restSeconds: Math.round(v) })} step={15} min={30} max={600} unit="ثانیه" />
            </div>
          </Field>
          <Field label="هدف جلسات هفتگی">
            <div className="flex justify-start">
              <NumStepper value={settings.weeklyGoal} onChange={(v) => setSettings({ weeklyGoal: Math.round(v) })} step={1} min={1} max={7} unit="جلسه" />
            </div>
          </Field>
          <Field label="صدای تایمر">
            <Segmented
              value={settings.sound ? "on" : "off"} onChange={(v) => setSettings({ sound: v === "on" })}
              options={[{ value: "on", label: "روشن" }, { value: "off", label: "خاموش" }]}
            />
          </Field>
        </div>
      </Card>

      {/* اهداف تغذیه */}
      <Card title="اهداف تغذیه روزانه" action={<Target size={16} className="text-muted" />}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Field label="کالری">
            <NumStepper value={settings.kcalGoal} onChange={(v) => setSettings({ kcalGoal: Math.round(v) })} step={50} min={800} max={6000} width="5rem" />
          </Field>
          <Field label="پروتئین (گرم)">
            <NumStepper value={settings.proteinGoal} onChange={(v) => setSettings({ proteinGoal: Math.round(v) })} step={5} min={30} max={400} width="5rem" />
          </Field>
          <Field label="کربوهیدرات (گرم)">
            <NumStepper value={settings.carbsGoal} onChange={(v) => setSettings({ carbsGoal: Math.round(v) })} step={10} min={30} max={800} width="5rem" />
          </Field>
          <Field label="چربی (گرم)">
            <NumStepper value={settings.fatGoal} onChange={(v) => setSettings({ fatGoal: Math.round(v) })} step={5} min={20} max={300} width="5rem" />
          </Field>
        </div>
      </Card>

      {/* داده‌ها */}
      <SectionTitle>داده‌ها</SectionTitle>
      <Card subtitle="همه‌ی داده‌ها فقط در مرورگر همین دستگاه ذخیره می‌شود؛ با پشتیبان‌گیری خیالت راحت است.">
        <div className="grid sm:grid-cols-2 gap-2.5">
          <Btn variant="soft" onClick={doExport}>
            <Download size={15} /> خروجی پشتیبان (JSON)
          </Btn>
          <Btn variant="soft" onClick={() => fileRef.current?.click()}>
            <Upload size={15} /> درون‌ریزی پشتیبان
          </Btn>
          <Btn variant="outline" onClick={() => setConfirmDemo(true)}>
            <Database size={15} /> بارگذاری داده نمونه
          </Btn>
          <Btn variant="danger" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> پاک‌سازی کامل
          </Btn>
        </div>
        <input
          ref={fileRef} type="file" accept="application/json,.json" className="hidden"
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }}
        />
      </Card>

      {/* درباره */}
      <Card title="درباره جیم">
        <div className="text-[12px] leading-7 text-muted">
          <p>
            <span className="font-extrabold text-fg">جیم</span> — دفترچه تمرین باشگاه به زبان فارسی؛ نسخه ۱٫۰٫۰
          </p>
          <p>
            یک پیاده‌سازی مستقل و متن‌باز که از اپ{" "}
            <a href="https://github.com/InLitX/GymMane" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">GymMane</a>{" "}
            الهام گرفته است. فونت{" "}
            <a href="https://github.com/rastikerdar/vazirmatn" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">وزیرمتن</a>{" "}
            و آیکون‌های{" "}
            <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">Lucide</a>.
          </p>
          <p className="flex items-center gap-1.5 mt-1">
            <Timer size={13} /> بدون حساب کاربری، بدون سرور، بدون ردیابی.
          </p>
        </div>
      </Card>

      {/* تأیید داده نمونه */}
      <Modal open={confirmDemo} onClose={() => setConfirmDemo(false)} title="بارگذاری داده نمونه؟">
        <p className="text-sm text-muted leading-6">
          داده‌های فعلی تو با یک نمونه دو ماهه از تمرین، تغذیه و وزن بدن جایگزین می‌شود. قبل از بارگذاری می‌توانی خروجی پشتیبان بگیری.
        </p>
        <div className="flex gap-2 mt-4">
          <Btn variant="soft" className="flex-1" onClick={() => setConfirmDemo(false)}>انصراف</Btn>
          <Btn
            variant="primary" className="flex-1"
            onClick={() => { setConfirmDemo(false); resetAll(true); }}
          >
            بارگذاری
          </Btn>
        </div>
      </Modal>

      {/* تأیید پاک‌سازی */}
      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="پاک‌سازی کامل داده‌ها؟">
        <p className="text-sm text-muted leading-6">
          همه‌ی جلسات، برنامه‌ها، تغذیه، وزن بدن و حرکات سفارشی برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.
        </p>
        <div className="flex gap-2 mt-4">
          <Btn variant="soft" className="flex-1" onClick={() => setConfirmReset(false)}>انصراف</Btn>
          <Btn
            variant="danger" className="flex-1"
            onClick={() => { setConfirmReset(false); resetAll(false); }}
          >
            پاک کن
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
