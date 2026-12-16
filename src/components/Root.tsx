/* سوئیچر نماها — بر اساس وضعیت ناوبری و جلسه فعال */
"use client";

import { useEffect, useState } from "react";
import { useGym } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { Logo } from "./AppShell";
import { HomeView } from "@/views/HomeView";
import { TrainView } from "@/views/TrainView";
import { SessionView } from "@/views/SessionView";
import { LibraryView } from "@/views/LibraryView";
import { RoutinesView } from "@/views/RoutinesView";
import { ProgressView } from "@/views/ProgressView";
import { NutritionView } from "@/views/NutritionView";
import { BodyView } from "@/views/BodyView";
import { SettingsView } from "@/views/SettingsView";

function Splash() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center gap-4">
      <div className="anim-pulse"><Logo size={56} /></div>
      <p className="text-xs text-muted">در حال بارگذاری جیم…</p>
    </div>
  );
}

export function Root() {
  const view = useNav((s) => s.view);
  const hasActive = useGym((s) => !!s.activeSession);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <Splash />;

  const key = hasActive && view === "train" ? "session" : view;
  const inner = (() => {
    switch (key) {
      case "home": return <HomeView />;
      case "train": return <TrainView />;
      case "session": return <SessionView />;
      case "library": return <LibraryView />;
      case "routines": return <RoutinesView />;
      case "progress": return <ProgressView />;
      case "nutrition": return <NutritionView />;
      case "body": return <BodyView />;
      case "settings": return <SettingsView />;
      default: return <HomeView />;
    }
  })();

  return (
    <div key={key} className="anim-page">
      {inner}
    </div>
  );
}