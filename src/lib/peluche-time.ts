// Time of day for the playground, from the visitor's own clock (or a manual override).
// night: 0 (day) .. 1 (full night). warm: 0 .. 1 golden-hour tint around dawn and dusk.
import { useEffect, useState } from "react";

export type TimeMode = "auto" | "day" | "night";
export type Light = { night: number; warm: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function lightAt(hours: number): Light {
  const h = hours;
  // full night 21:00–05:00, dawn 05:00–07:00, dusk 18:30–21:00
  const night = h >= 21 || h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h >= 18.5 ? (h - 18.5) / 2.5 : 0;
  const warm = Math.max(clamp01(1 - Math.abs(h - 6.4) / 1.4), clamp01(1 - Math.abs(h - 19.4) / 1.6));
  return { night: clamp01(night), warm };
}

const KEY = "peluche-time";

/** Current light, updated every minute. Mode is remembered in this browser. */
export function useSceneLight(): { light: Light; mode: TimeMode; setMode: (m: TimeMode) => void; auto: Light } {
  const [mode, setModeState] = useState<TimeMode>("auto");
  const [auto, setAuto] = useState<Light>({ night: 0, warm: 0 });
  useEffect(() => {
    try {
      const m = localStorage.getItem(KEY);
      if (m === "day" || m === "night" || m === "auto") setModeState(m);
    } catch { /* storage blocked */ }
    const tick = () => { const d = new Date(); setAuto(lightAt(d.getHours() + d.getMinutes() / 60)); };
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);
  const setMode = (m: TimeMode) => {
    setModeState(m);
    try { localStorage.setItem(KEY, m); } catch { /* storage blocked */ }
  };
  const light = mode === "day" ? { night: 0, warm: 0 } : mode === "night" ? { night: 1, warm: 0 } : auto;
  return { light, mode, setMode, auto };
}
