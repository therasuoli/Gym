/* وضعیت ناوبری بین نماها — جدا از استور اصلی تا ذخیره نشود */
"use client";

import { create } from "zustand";

export type ViewKey =
  | "home" | "train" | "library" | "routines"
  | "progress" | "nutrition" | "body" | "settings";

interface NavState {
  view: ViewKey;
  goto: (v: ViewKey) => void;
}

export const useNav = create<NavState>((set) => ({
  view: "home",
  goto: (v) => set({ view: v }),
}));
