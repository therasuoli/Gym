/* انواع داده اصلی جیم */

export type Muscle =
  | "chest" | "lats" | "traps" | "shoulders" | "biceps" | "triceps"
  | "forearms" | "abs" | "obliques" | "lowerBack" | "glutes" | "quads"
  | "hamstrings" | "calves" | "adductors" | "neck";

export type Equipment =
  | "barbell" | "dumbbell" | "machine" | "cable" | "bodyweight" | "kettlebell" | "band";

export interface Exercise {
  id: string;
  name: string; /* نام فارسی */
  nameEn: string;
  primary: Muscle; /* عضله اصلی */
  muscles: Muscle[]; /* همه عضلات درگیر */
  equipment: Equipment;
  level: 1 | 2 | 3; /* ۱ مبتدی ۲ متوسط ۳ پیشرفته */
  instructions: string[];
  tip?: string;
  custom?: boolean;
}

export type SetType = "warmup" | "normal" | "drop" | "failure";

export interface SetLog {
  id: string;
  weight: number; /* کیلوگرم — همیشه ذخیره در کیلو */
  reps: number;
  rpe?: number; /* ۱ تا ۱۰ */
  type: SetType;
  done: boolean;
}

export interface SessionExercise {
  exerciseId: string;
  sets: SetLog[];
}

export interface Session {
  id: string;
  date: string; /* ISO تاریخ */
  start: number; /* تایم‌استمپ شروع */
  end?: number;
  name?: string; /* نام جلسه/برنامه */
  routineId?: string;
  exercises: SessionExercise[];
  feeling?: 1 | 2 | 3; /* ۱ ضعیف ۲ معمول ۳ عالی */
}

export interface RoutineDay {
  name: string; /* نام روز، مثل «شنبه — پوش» */
  exerciseIds: string[];
}

export interface Routine {
  id: string;
  name: string;
  desc?: string;
  tag?: string; /* برچسب مثل «قدرتی» */
  days: RoutineDay[];
  createdAt: string;
  template?: boolean; /* قالب آماده */
}

export interface Food {
  id: string;
  name: string;
  kcal: number; /* در واحد «per» */
  protein: number;
  carbs: number;
  fat: number;
  per: string; /* مثلا «۱۰۰ گرم» یا «۱ عدد» */
  custom?: boolean;
}

export interface FoodLogEntry {
  id: string;
  foodId: string;
  grams: number; /* اگر واحد عدد بود یعنی تعداد */
  meal: MealKey;
}

export type MealKey = "breakfast" | "lunch" | "dinner" | "snack";

export interface NutritionDay {
  foods: FoodLogEntry[];
  water: number; /* لیوان ۲۵۰ میلی‌لیتر */
}

export interface Measurements {
  chest?: number;
  waist?: number;
  arm?: number;
  thigh?: number;
  hips?: number;
  shoulders?: number;
  neck?: number;
}

export interface BodyLog {
  date: string; /* ISO */
  weight: number; /* کیلوگرم */
  measurements?: Measurements;
}

export interface Profile {
  name: string;
  height: number; /* سانتی‌متر */
  gender?: "male" | "female";
  birthYear?: number;
}

export interface Settings {
  unit: "kg" | "lb";
  theme: "dark" | "light";
  restSeconds: number;
  sound: boolean;
  weeklyGoal: number; /* جلسه در هفته */
  kcalGoal: number;
  proteinGoal: number; /* گرم */
  carbsGoal: number;
  fatGoal: number;
}

export interface ToastMsg {
  id: number;
  text: string;
  kind?: "ok" | "bad" | "info";
}

export interface RestState {
  endAt: number; /* تایم‌استمپ پایان */
  total: number; /* کل ثانیه */
  pausedRemaining?: number; /* باقیمانده هنگام توقف */
}

export interface GymState {
  /* داده‌ها */
  profile: Profile;
  settings: Settings;
  exercises: Exercise[];
  customFoods: Food[];
  routines: Routine[];
  sessions: Session[];
  bodyLogs: BodyLog[];
  nutrition: Record<string, NutritionDay>;
  activeSession: Session | null;

  /* گذرا */
  toast: ToastMsg | null;
  rest: RestState | null;

  /* اکشن‌ها */
  setSettings: (s: Partial<Settings>) => void;
  setProfile: (p: Partial<Profile>) => void;
  toastIt: (text: string, kind?: ToastMsg["kind"]) => void;
  clearToast: () => void;

  startSession: (exerciseIds: string[], name?: string, routineId?: string) => void;
  updateSet: (exIdx: number, setId: string, patch: Partial<SetLog>) => void;
  addSet: (exIdx: number, set?: Partial<SetLog>) => void;
  removeSet: (exIdx: number, setId: string) => void;
  addExerciseToSession: (exerciseId: string) => void;
  removeExerciseFromSession: (exIdx: number) => void;
  cancelSession: () => void;
  finishSession: (feeling?: 1 | 2 | 3) => void;
  deleteSession: (id: string) => void;

  startRest: (seconds?: number) => void;
  addRest: (seconds: number) => void;
  pauseRest: () => void;
  resumeRest: () => void;
  stopRest: () => void;

  addRoutine: (r: Omit<Routine, "id" | "createdAt">) => string;
  updateRoutine: (id: string, r: Partial<Routine>) => void;
  deleteRoutine: (id: string) => void;

  addCustomExercise: (e: Omit<Exercise, "id" | "custom">) => void;
  deleteCustomExercise: (id: string) => void;

  logFood: (date: string, foodId: string, grams: number, meal: MealKey) => void;
  removeFood: (date: string, entryId: string) => void;
  setWater: (date: string, glasses: number) => void;
  addCustomFood: (f: Omit<Food, "id" | "custom">) => void;

  addBodyLog: (log: Omit<BodyLog, "date"> & { date?: string }) => void;

  importData: (json: unknown) => boolean;
  resetAll: (withDemo: boolean) => void;
}
