/* بانک غذاهای فارسی — مقادیر در هر ۱۰۰ گرم یا هر عدد */
import type { Food } from "../types";

const g = (kcal: number, protein: number, carbs: number, fat: number) => ({ kcal, protein, carbs, fat, per: "100g" });
const pc = (kcal: number, protein: number, carbs: number, fat: number) => ({ kcal, protein, carbs, fat, per: "1pc" });

export const FOODS: Food[] = [
  /* غلات و نان */
  { id: "sangak", name: "نان سنگک", ...g(274, 9, 55, 1.2) },
  { id: "barbari", name: "نان بربری", ...g(286, 8.9, 56, 2.2) },
  { id: "rice-white", name: "برنج سفید پخته", ...g(130, 2.7, 28, 0.3) },
  { id: "rice-brown", name: "برنج قهوه‌ای پخته", ...g(123, 2.7, 26, 1) },
  { id: "oats", name: "جو دوسر خشک", ...g(389, 16.9, 66, 6.9) },
  { id: "pasta", name: "ماکارونی پخته", ...g(158, 5.8, 31, 0.9) },
  { id: "potato-boiled", name: "سیب‌زمینی آب‌پز", ...g(87, 1.9, 20, 0.1) },
  { id: "bread-lavash", name: "نان لواش", ...g(275, 9, 57, 1.1) },

  /* گوشت و پروتئین حیوانی */
  { id: "chicken-grilled", name: "سینه مرغ گریل‌شده", ...g(165, 31, 0, 3.6) },
  { id: "chicken-thigh", name: "ران مرغ بدون پوست", ...g(184, 24, 0, 9) },
  { id: "beef-mince", name: "گوشت چرخ‌کرده گوساله", ...g(240, 26, 0, 14) },
  { id: "beef-steak", name: "استیک گوساله", ...g(217, 27, 0, 11) },
  { id: "lamb-chop", name: "چرخ گوشت گوسفند", ...g(282, 25, 0, 19) },
  { id: "turkey-breast", name: "سینه بوقلمون", ...g(135, 29, 1.7, 1.2) },
  { id: "fish-trout", name: "قزل‌آلا", ...g(168, 21, 0, 8.7) },
  { id: "fish-white", name: "ماهی سفید", ...g(105, 20, 0, 2.3) },
  { id: "shrimp", name: "میگو پخته", ...g(99, 24, 0, 0.3) },
  { id: "tuna-can", name: "تن ماهی در آب", ...g(116, 26, 0, 1) },
  { id: "egg", name: "تخم‌مرغ", ...pc(72, 6.3, 0.4, 4.8) },
  { id: "egg-white", name: "سفیده تخم‌مرغ", ...pc(17, 3.6, 0.2, 0.1) },

  /* لبنیات */
  { id: "cheese-white", name: "پنیر سفید ایرانی", ...g(260, 17, 2, 21) },
  { id: "cheese-feta-light", name: "پنیر کم‌چرب", ...g(174, 20, 2.5, 9) },
  { id: "milk", name: "شیر پرچرب", ...g(61, 3.2, 4.8, 3.3) },
  { id: "milk-lowfat", name: "شیر کم‌چرب", ...g(42, 3.4, 5, 1) },
  { id: "yogurt-plain", name: "ماست معمولی", ...g(61, 3.5, 4.7, 3.3) },
  { id: "yogurt-strained", name: "ماست چکیده", ...g(97, 10, 6, 4) },
  { id: "doogh", name: "دوغ", ...g(34, 1.9, 3.4, 1.6) },
  { id: "cream-cheese", name: "پنیر خامه‌ای", ...g(342, 6, 4, 34) },
  { id: "pizza-cheese", name: "پنیر پیتزا", ...g(302, 22, 2.2, 22) },
  { id: "butter", name: "کره حیوانی", ...g(717, 0.9, 0.1, 81) },

  /* حبوبات و مغزها */
  { id: "lentil-cooked", name: "عدس پخته", ...g(116, 9, 20, 0.4) },
  { id: "chickpea-cooked", name: "نخود پخته", ...g(164, 8.9, 27, 2.6) },
  { id: "bean-cooked", name: "لوبیا چیتی پخته", ...g(127, 8.7, 22.8, 0.5) },
  { id: "almond", name: "بادام خام", ...g(579, 21, 22, 50) },
  { id: "walnut", name: "گردو", ...g(654, 15, 14, 65) },
  { id: "peanut-butter", name: "کره بادام‌زمینی", ...g(588, 25, 20, 50) },
  { id: "pistachio", name: "پسته", ...g(560, 20, 28, 45) },

  /* میوه‌ها */
  { id: "banana", name: "موز", ...pc(105, 1.3, 27, 0.4) },
  { id: "apple", name: "سیب", ...pc(95, 0.5, 25, 0.3) },
  { id: "orange", name: "پرتقال", ...pc(62, 1.2, 15, 0.2) },
  { id: "grapes", name: "انگور", ...g(69, 0.7, 18, 0.2) },
  { id: "dates", name: "خرما", ...pc(66, 0.4, 18, 0.1) },
  { id: "watermelon", name: "هندوانه", ...g(30, 0.6, 7.6, 0.2) },

  /* سبزیجات و سالاد */
  { id: "broccoli", name: "بروکلی بخارپز", ...g(35, 2.4, 7, 0.4) },
  { id: "salad-shirazi", name: "سالاد شیرازی", ...g(45, 1.2, 7, 1.5) },
  { id: "cucumber", name: "خیار", ...g(15, 0.7, 3.6, 0.1) },
  { id: "tomato", name: "گوجه‌فرنگی", ...g(18, 0.9, 3.9, 0.2) },
  { id: "carrot", name: "هویج", ...g(41, 0.9, 9.6, 0.2) },
  { id: "spinach-cooked", name: "اسفناج پخته", ...g(23, 2.9, 3.6, 0.4) },

  /* غذاهای ترکیبی رایج */
  { id: "kabab-kobide", name: "کباب کوبیده", ...g(220, 18, 2, 15) },
  { id: "ghormeh-sabzi", name: "قرمه‌سبزی", ...g(135, 8, 8, 7.5) },
  { id: "kuku-sabzi", name: "کوکوسبزی", ...g(180, 9, 9, 12) },
  { id: "mirza-ghasemi", name: "میرزاقاسمی", ...g(150, 6, 10, 9) },
  { id: "omelette", name: "املت", ...g(154, 9, 3, 12) },

  /* مکمل و متفرقه */
  { id: "whey-scoop", name: "پروتئین وی (اسکوپ ۳۰ گرم)", ...pc(120, 24, 3, 1.5) },
  { id: "honey", name: "عسل", ...g(304, 0.3, 82, 0) },
  { id: "dark-choc", name: "شکلات تلخ ۷۰٪", ...g(598, 7.8, 46, 43) },
  { id: "olive-oil", name: "روغن زیتون", ...g(884, 0, 0, 100) },
  { id: "tea-sugar", name: "چای با قند (یک استکان)", ...pc(30, 0, 7.5, 0) },
];

export const FOOD_MAP: Map<string, Food> = new Map(FOODS.map((f) => [f.id, f]));
