// California road trip: everyone rides in a blue Honda Civic convertible (top down) cruising Highway 1,
// seen from above on a road that runs top to bottom. The car sits under the plushies and they ride in
// its seats: driver and shotgun up front, the rest on the back bench and perched on the rear deck.
// The car bobs in place in its lane while tar seams rush past; three highway signs show the miles left to Carmel, Santa Barbara and LA.
import { useEffect, useState } from "react";
import civic from "@/assets/peluche/vehicles/civic-top.png";

export type CarSpec = { x: number; top: number; w: number };

const ASPECT = 400 / 211; // civic-top.png height / width (the car points down the road: south to LA)
/** Car length in picture % (the picture is 16:10). */
const carL = (c: CarSpec) => c.w * ASPECT * 1.6;
/** Plushie scale while riding. */
export const CAR_SCALE = 0.5;

/** Seats (where the feet go) as [across, along] shares of the car box; the front of the car is at the bottom. */
const FRONT: Record<string, [number, number]> = { penguin: [0.66, 0.49], "tiger-piggy": [0.35, 0.49] };
const BACK: [number, number][] = [[0.3, 0.31], [0.5, 0.31], [0.7, 0.31], [0.3, 0.2], [0.5, 0.2], [0.7, 0.2]];

/** Where plushie `id` (the k-th back rider) sits: its feet, in picture %. */
export function seatOf(c: CarSpec, id: string, k: number): { x: number; y: number } {
  const [a, b] = FRONT[id] ?? BACK[k % BACK.length]!;
  return { x: c.x - c.w / 2 + a * c.w, y: c.top + b * carL(c) };
}

/** The car itself, under the plushies. */
export function RoadTripCar({ car, night }: { car: CarSpec; night: number }) {
  return (
    <div aria-hidden className="peluche-car-bob pointer-events-none absolute z-[1]" style={{ left: `${car.x - car.w / 2}%`, top: `${car.top}%`, width: `${car.w}%` }}>
      {night > 0.5 && <span className="absolute left-[4%] right-[4%] top-[97%] h-[40%]" style={{ background: "linear-gradient(to bottom, rgb(255 246 176 / 0.5), transparent)" }} />}
      <img src={civic} alt="" draggable={false} className="pixelated block w-full max-w-none" style={{ filter: night > 0.5 ? "brightness(0.75) saturate(0.9)" : undefined }} />
    </div>
  );
}

const STOPS: [string, number][] = [["Carmel", 12], ["Santa Barbara", 236], ["Los Ángeles", 331]];
const MILE_MS = 3000; // one mile every 3 s; after LA the trip starts over

/** Tar seams rushing up the road (we drive down it, in the southbound lane) and one green highway sign per stop, each with
 *  the miles left to get there, counting down as we drive (picture %). `signs` are where each post ends. */
export function RoadTripScroll({ road, signs, night }: { road: [number, number]; signs: { x: number; y: number }[]; night: number }) {
  const [driven, setDriven] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDriven((d) => (d >= STOPS[STOPS.length - 1]![1] + 5 ? 0 : d + 1)), MILE_MS);
    return () => clearInterval(t);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* tar seams across the asphalt rush up past the car */}
      <div className="peluche-road-v absolute inset-y-0" style={{ left: `${road[0]}%`, width: `${road[1] - road[0]}%` }} />
      {STOPS.map(([name, mi], k) => {
        const at = signs[k]; if (!at) return null;
        const left = mi - driven;
        return (
          <div key={name} className="absolute flex flex-col items-center" style={{ left: `${at.x}%`, top: `${at.y}%`, translate: "-50% -100%", filter: night > 0.5 ? "brightness(0.8)" : undefined }}>
            <div className="flex flex-col items-center border-[0.25cqw] border-white bg-[#1f7a46] px-[0.9cqw] py-[0.35cqw] font-mono font-bold uppercase leading-tight tracking-wide text-white shadow-[0_0_0_0.15cqw_#0e3d23]">
              <span className="text-[max(8px,1.25cqw)]">{name}</span>
              <span className="text-[max(8px,1.25cqw)] text-[#ffe680]">{left > 0 ? `${left} mi` : "We're here!"}</span>
            </div>
            <div className="flex w-[60%] justify-between"><span className="h-[2.2cqw] w-[0.4cqw] bg-[#8a8a8a]" /><span className="h-[2.2cqw] w-[0.4cqw] bg-[#8a8a8a]" /></div>
          </div>
        );
      })}
    </div>
  );
}
