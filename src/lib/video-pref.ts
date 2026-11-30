// Visitor setting for the character videos (the sparkle button in the header).
// Off by default. Turning it on also fires a one-off "play everything once" burst.
import { useEffect, useState } from "react";

const KEY = "tz-character-videos";

let enabled = false;
let burst = 0; // increments each time the setting is switched on
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  try {
    enabled = window.localStorage.getItem(KEY) === "on";
  } catch {
    // storage blocked (private mode etc.): stay off
  }
}

export function setVideosEnabled(on: boolean) {
  enabled = on;
  if (on) burst++;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn());
}

/** `[enabled, burst]` — `burst` changes every time the setting is switched on. */
export function useVideoPref(): [boolean, number] {
  // Start "off" on both server and first client render so hydration matches,
  // then pick up the saved setting.
  // (burst isn't rendered, so seeding it with the live value is hydration-safe and
  // means components mounted later don't mistake an old burst for a new one)
  const [state, setState] = useState<[boolean, number]>([false, burst]);
  useEffect(() => {
    const sync = () => setState([enabled, burst]);
    sync();
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);
  return state;
}
