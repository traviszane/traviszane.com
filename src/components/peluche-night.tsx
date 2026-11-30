// A soft golden-hour glow over the scene around sunrise and sunset.
// (Day and night themselves are real pictures: Scene.alt, cross-faded in PeluchePlayground.)
import type { Light } from "@/lib/peluche-time";

export function GoldenHour({ light }: { light: Light }) {
  const a = light.warm * (1 - Math.abs(light.night - 0.5)); // strongest mid-way between day and night
  if (a < 0.02) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ opacity: a * 0.9, mixBlendMode: "soft-light", background: "linear-gradient(to bottom, rgba(255,120,80,0.9), rgba(255,180,110,0.6) 55%, rgba(255,150,90,0.5))" }}
    />
  );
}
