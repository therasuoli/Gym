/* برنامه‌های قالب آماده جیم */
import type { Routine } from "../types";

export const TEMPLATE_ROUTINES: Routine[] = [
  {
    id: "tpl-ppl",
    name: "پوش / پول / پا",
    desc: "کلاسیک‌ترین چیدمان سه‌روزه برای عضله‌سازی؛ هر جلسه یک گروه بزرگ.",
    tag: "عضله‌سازی",
    days: [
      {
        name: "روز ۱ — پوش (سینه، سرشانه، پشت‌بازو)",
        exerciseIds: ["bench-press", "db-incline-press", "ohp-db", "db-lateral", "triceps-pushdown"],
      },
      {
        name: "روز ۲ — پول (زیربغل، کول، جلوبازو)",
        exerciseIds: ["pullup", "barbell-row", "lat-pulldown", "face-pull", "bb-curl"],
      },
      {
        name: "روز ۳ — پا (چهارسر، پشت پا، ساق)",
        exerciseIds: ["back-squat", "romanian-deadlift", "leg-press", "leg-curl-lying", "standing-calf"],
      },
    ],
    createdAt: "2026-01-01T00:00:00.000Z",
    template: true,
  },
  {
    id: "tpl-full",
    name: "فول‌بادی سه‌روزه",
    desc: "همه‌ی بدن در هر جلسه؛ مناسب شروع تمرین و هفته‌های شلوغ.",
    tag: "مبتدی‌پسند",
    days: [
      {
        name: "جلسه الف",
        exerciseIds: ["back-squat", "bench-press", "barbell-row", "db-lateral", "plank"],
      },
      {
        name: "جلسه ب",
        exerciseIds: ["romanian-deadlift", "ohp-db", "lat-pulldown", "bb-curl", "crunch"],
      },
      {
        name: "جلسه ج",
        exerciseIds: ["leg-press", "db-incline-press", "seated-cable-row", "hammer-curl", "glute-bridge"],
      },
    ],
    createdAt: "2026-01-01T00:00:00.000Z",
    template: true,
  },
  {
    id: "tpl-upper-lower",
    name: "بالاتنه / پایین‌تنه",
    desc: "چهارروزه؛ هر گروه دو بار در هفته با حجم مناسب.",
    tag: "قدرتی",
    days: [
      {
        name: "بالاتنه — قدرت",
        exerciseIds: ["bench-press", "barbell-row", "ohp-bb", "pullup", "bb-curl"],
      },
      {
        name: "پایین‌تنه — قدرت",
        exerciseIds: ["back-squat", "romanian-deadlift", "leg-extension", "seated-calf"],
      },
      {
        name: "بالاتنه — حجم",
        exerciseIds: ["db-incline-press", "seated-cable-row", "db-lateral", "cable-fly", "hammer-curl"],
      },
      {
        name: "پایین‌تنه — حجم",
        exerciseIds: ["leg-press", "leg-curl-lying", "bulgarian-split", "hip-thrust", "standing-calf"],
      },
    ],
    createdAt: "2026-01-01T00:00:00.000Z",
    template: true,
  },
  {
    id: "tpl-home",
    name: "خانه بدون تجهیزات",
    desc: "فقط با وزن بدن؛ برای روزهایی که به باشگاه نمی‌رسی.",
    tag: "وزن بدن",
    days: [
      {
        name: "بالای بدن",
        exerciseIds: ["pushup", "chinup", "bench-dip", "plank"],
      },
      {
        name: "پایین بدن",
        exerciseIds: ["goblet-squat", "lunge", "glute-bridge", "leg-raise"],
      },
    ],
    createdAt: "2026-01-01T00:00:00.000Z",
    template: true,
  },
];
