// Time of day for the playground: the visitor's own clock ("auto" = My Time), the place's own
// clock ("local", from Scene.tz), or forced day / night.
// night: 0 (day) .. 1 (full night). warm: 0 .. 1 golden-hour tint around dawn and dusk.
import { useEffect, useState } from "react";

export type TimeMode = "auto" | "local" | "day" | "night";
export type Light = { night: number; warm: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function lightAt(hours: number): Light {
  const h = hours;
  // full night 21:00–05:00, dawn 05:00–07:00, dusk 18:30–21:00
  const night = h >= 21 || h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h >= 18.5 ? (h - 18.5) / 2.5 : 0;
  const warm = Math.max(clamp01(1 - Math.abs(h - 6.4) / 1.4), clamp01(1 - Math.abs(h - 19.4) / 1.6));
  return { night: clamp01(night), warm };
}

/** Hours (0–24, fractional) at this moment in an IANA time zone (or the visitor's own). */
export function hoursIn(d: Date, tz?: string): number {
  if (!tz) return d.getHours() + d.getMinutes() / 60;
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d);
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0), m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h + m / 60;
  } catch { return d.getHours() + d.getMinutes() / 60; }
}

/** "7:42 PM" in a time zone (or the visitor's own). */
export function clockText(d: Date, tz?: string, lang = "en"): string {
  try { return d.toLocaleTimeString(lang === "es" ? "es-MX" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }); }
  catch { return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
}

const KEY = "peluche-time";

/** Current light for a place, updated every 30 s. Mode is remembered in this browser. */
export function useSceneLight(tz?: string): { light: Light; mode: TimeMode; setMode: (m: TimeMode) => void; auto: Light; local: Light; now: Date } {
  const [mode, setModeState] = useState<TimeMode>("auto");
  const [now, setNow] = useState(() => new Date(0));
  useEffect(() => {
    try {
      const m = localStorage.getItem(KEY);
      if (m === "day" || m === "night" || m === "auto" || m === "local") setModeState(m);
    } catch { /* storage blocked */ }
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  const setMode = (m: TimeMode) => {
    setModeState(m);
    try { localStorage.setItem(KEY, m); } catch { /* storage blocked */ }
  };
  const ready = now.getTime() > 0;
  const auto = ready ? lightAt(hoursIn(now)) : { night: 0, warm: 0 };
  const local = ready ? lightAt(hoursIn(now, tz)) : { night: 0, warm: 0 };
  const light = mode === "day" ? { night: 0, warm: 0 } : mode === "night" ? { night: 1, warm: 0 } : mode === "local" ? local : auto;
  return { light, mode, setMode, auto, local, now };
}

/** The light right now for a place, read straight from the clock and the saved mode (for use outside render,
 *  e.g. to preload the night picture before switching places). */
export function lightNow(tz?: string): Light {
  let mode: TimeMode = "auto";
  try { const m = localStorage.getItem(KEY); if (m === "day" || m === "night" || m === "local") mode = m; } catch { /* storage blocked */ }
  if (mode === "day") return { night: 0, warm: 0 };
  if (mode === "night") return { night: 1, warm: 0 };
  return lightAt(hoursIn(new Date(), mode === "local" ? tz : undefined));
}
