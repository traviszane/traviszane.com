import { useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Character } from "@/lib/characters";
import { useTheme } from "./ThemeProvider";
import { useVideoPref } from "@/lib/video-pref";

interface Props {
  character: Character;
  size?: "md" | "lg" | "xl";
  active?: boolean;
  /** Play video once on mount, then revert to sprite. Adds a replay button. */
  playOnce?: boolean;
}

const sizeMap = {
  md: "h-56 max-h-full",
  lg: "h-full w-full max-h-full max-w-full",
  xl: "h-[28rem] max-h-full",
};

// Shared mute preference across all video instances
let globalMuted = true;
const muteListeners = new Set<(m: boolean) => void>();
function setGlobalMuted(m: boolean) {
  globalMuted = m;
  muteListeners.forEach((fn) => fn(m));
}

export function CharacterSprite({ character, size = "lg", active = false, playOnce = false }: Props) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isPainterly = !isDark;
  const color = `var(${character.colorVar})`;
  const src = character.sprite;
  const videoSrc = isDark ? (character.painterlyVideoDark ?? character.painterlyVideo) : character.painterlyVideo;
  // Videos only run when the visitor has switched on the sparkle in the header.
  const [videosOn, burst] = useVideoPref();
  const hasVideo = videosOn && !!videoSrc;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(globalMuted);
  const [onceShowing, setOnceShowing] = useState(playOnce);
  const [videoReady, setVideoReady] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);
  // Switching the sparkle on plays every visible video once, then back to the sprite.
  const [bursting, setBursting] = useState(false);
  const firstBurst = useRef(burst);
  useEffect(() => {
    if (burst === firstBurst.current) return;
    firstBurst.current = burst;
    if (playOnce) setOnceShowing(true);
    else setBursting(true);
  }, [burst, playOnce]);

  useEffect(() => {
    const fn = (m: boolean) => setMuted(m);
    muteListeners.add(fn);
    return () => { muteListeners.delete(fn); };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    setCoarsePointer(mq.matches);
    const fn = (e: MediaQueryListEvent) => setCoarsePointer(e.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);

  // On coarse-pointer (mobile) homepage cards, never auto-play — show sprite only.
  // The click-in page uses playOnce, which still triggers playback there.
  const showVideo = playOnce ? onceShowing : bursting || (active && !coarsePointer);

  // Drive playback (intentionally excludes `muted` so toggling volume doesn't restart)
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !hasVideo) return;
    if (showVideo) {
      try { v.currentTime = 0; } catch {}
      v.muted = muted;
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showVideo, hasVideo, videoSrc]);

  // Apply mute changes without restarting playback
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = muted;
  }, [muted]);

  const replay = () => {
    setOnceShowing(true);
  };
  const handleEnded = () => {
    if (playOnce) setOnceShowing(false);
    setBursting(false);
  };



  // Sailor-Moon style transformation between modes
  const [transforming, setTransforming] = useState(false);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setTransforming(true);
    if (playOnce && hasVideo) {
      // Force a re-trigger even if already showing
      setOnceShowing(false);
      const r = window.setTimeout(() => setOnceShowing(true), 16);
      const t = window.setTimeout(() => setTransforming(false), 1000);
      return () => { window.clearTimeout(t); window.clearTimeout(r); };
    }
    const t = window.setTimeout(() => setTransforming(false), 1000);
    return () => window.clearTimeout(t);
  }, [isPainterly, playOnce, hasVideo]);

  return (
    <div className="relative flex h-full max-h-full min-h-0 w-full items-end justify-center overflow-hidden">
      <div
        aria-hidden
        className={cn(
          "absolute bottom-4 left-1/2 -translate-x-1/2 w-[70%] h-12 rounded-[50%] blur-2xl transition-opacity duration-500",
          active ? "opacity-90 anim-glow" : "opacity-40",
        )}
        style={{ background: color }}
      />
      <div
        aria-hidden
        className={cn(
          "absolute bottom-2 left-1/2 -translate-x-1/2 w-[78%] h-3 rounded-full opacity-70",
          active && "anim-flicker",
        )}
        style={{
          background: `radial-gradient(ellipse, ${color} 0%, transparent 70%)`,
        }}
      />

      {/* Ambient drifting particles (painterly atmosphere) */}
      {isPainterly && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: "20%", top: "70%", dx: "30px", dy: "-180px", delay: "0s", size: 3 },
            { left: "35%", top: "85%", dx: "-40px", dy: "-220px", delay: "1.4s", size: 2 },
            { left: "60%", top: "75%", dx: "50px", dy: "-200px", delay: "2.6s", size: 3 },
            { left: "75%", top: "80%", dx: "-20px", dy: "-260px", delay: "3.8s", size: 2 },
            { left: "50%", top: "65%", dx: "20px", dy: "-240px", delay: "5s", size: 2 },
          ].map((p, i) => (
            <span
              key={i}
              className="absolute rounded-full anim-drift"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                background: color,
                boxShadow: `0 0 8px ${color}`,
                ["--dx" as string]: p.dx,
                ["--dy" as string]: p.dy,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Dark-mode embers — accent-colored sparks rising from the base */}
      {isDark && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: "18%", top: "82%", dx: "24px",  dy: "-260px", delay: "0s",   dur: "5.2s", size: 2 },
            { left: "28%", top: "88%", dx: "-18px", dy: "-300px", delay: "0.9s", dur: "6.4s", size: 3 },
            { left: "42%", top: "78%", dx: "32px",  dy: "-280px", delay: "1.8s", dur: "5.8s", size: 2 },
            { left: "50%", top: "90%", dx: "-10px", dy: "-340px", delay: "2.4s", dur: "6.8s", size: 4 },
            { left: "58%", top: "82%", dx: "26px",  dy: "-260px", delay: "3.1s", dur: "5.4s", size: 2 },
            { left: "70%", top: "86%", dx: "-28px", dy: "-310px", delay: "3.9s", dur: "6.2s", size: 3 },
            { left: "82%", top: "80%", dx: "16px",  dy: "-290px", delay: "4.6s", dur: "5.6s", size: 2 },
            { left: "36%", top: "72%", dx: "-22px", dy: "-220px", delay: "5.3s", dur: "5.0s", size: 2 },
          ].map((p, i) => (
            <span
              key={i}
              className="absolute rounded-full anim-ember"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                background: `radial-gradient(circle, white 0%, ${color} 55%, transparent 100%)`,
                boxShadow: `0 0 6px ${color}, 0 0 14px color-mix(in oklab, ${color} 70%, transparent), 0 0 28px color-mix(in oklab, ${color} 35%, transparent)`,
                ["--dx" as string]: p.dx,
                ["--dy" as string]: p.dy,
                ["--dur" as string]: p.dur,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {hasVideo ? (
        <div className={cn("relative flex items-end justify-center", sizeMap[size])}>
          <img
            key={src}
            src={src}
            alt={`${character.name}, ${character.className} sprite`}
            className={cn(
              "relative h-full w-auto max-h-full object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] pixelated anim-idle transition-opacity duration-500",
              showVideo && videoReady && "opacity-0",
              transforming && "anim-transform-in",
            )}
            width={512}
            height={512}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            loop={!playOnce && !bursting}
            playsInline
            {...({ "webkit-playsinline": "true" } as Record<string, string>)}
            muted={muted}
            autoPlay
            preload="auto"
            onPlaying={() => setVideoReady(true)}
            onPause={() => setVideoReady(false)}
            onEnded={handleEnded}
            className={cn(
              "absolute inset-0 h-full w-full object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] transition-opacity duration-500",
              showVideo && videoReady ? "opacity-100" : "opacity-0",
            )}
            width={512}
            height={512}
          />

          <div
            className={cn(
              "absolute bottom-2 right-2 z-10 flex items-center gap-1.5 transition-opacity",
              showVideo || playOnce ? "opacity-100" : "opacity-0 pointer-events-none",
            )}
          >
            {playOnce && !showVideo && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  replay();
                }}
                aria-label="Replay video"
                className="flex h-7 items-center gap-1.5 rounded-full border border-border bg-background/80 px-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/80 backdrop-blur-sm transition-colors hover:text-primary"
              >
                <Play className="h-3 w-3" />
                Replay
              </button>
            )}
            {showVideo && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setGlobalMuted(!muted);
                }}
                aria-label={muted ? "Unmute video" : "Mute video"}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background/80 text-foreground/80 backdrop-blur-sm transition-colors hover:text-primary"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
        </div>
      ) : (
        <img
          key={src}
          src={src}
          alt={`${character.name}, ${character.className} sprite`}
          className={cn(
            "relative object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] pixelated anim-idle",
            sizeMap[size],
            transforming && "anim-transform-in",
          )}
          width={512}
          height={512}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      )}

      {/* Sailor-Moon transformation flash + sparkles */}
      {transforming && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 anim-transform-flash"
            style={{
              background: `radial-gradient(circle at 50% 55%, ${color} 0%, color-mix(in oklab, ${color} 40%, transparent) 30%, transparent 65%)`,
              mixBlendMode: "screen",
            }}
          />
          {Array.from({ length: 14 }).map((_, i) => {
            const angle = (i / 14) * Math.PI * 2;
            const dist = 120 + (i % 3) * 30;
            const sx = Math.cos(angle) * dist;
            const sy = Math.sin(angle) * dist;
            const sz = 4 + (i % 3) * 2;
            return (
              <span
                key={i}
                className="absolute top-1/2 left-1/2 rounded-full anim-sparkle"
                style={{
                  width: sz,
                  height: sz,
                  background: "white",
                  boxShadow: `0 0 12px 2px ${color}, 0 0 4px white`,
                  animationDelay: `${(i % 5) * 40}ms`,
                  ["--sx" as string]: `${sx}px`,
                  ["--sy" as string]: `${sy}px`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
