import { useEffect, useRef, useState } from "react";
import { Sun, Moon, Sparkles } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";
import { setVideosEnabled, useVideoPref } from "@/lib/video-pref";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const [videosOn] = useVideoPref();

  // Lock every blink animation on the page to the same clock so they pulse in unison.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.getAnimations().forEach((a) => {
        if ((a as CSSAnimation).animationName === "blink") a.startTime = 0;
      });
    });
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const group = (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex items-center gap-0 sm:gap-0.5 rounded-md border border-border bg-card/70 p-0.5 backdrop-blur-sm shadow-[2px_2px_0_color-mix(in_oklab,var(--foreground)_8%,transparent)]"
    >
      <IconButton label="Dark" icon={Moon} active={isDark} onClick={() => { if (!isDark) toggle(); }} />
      <IconButton label="Light" icon={Sun} active={!isDark} onClick={() => { if (isDark) toggle(); }} />
      <span aria-hidden className="mx-0.5 h-3 sm:h-4 w-px bg-border" />
      <IconButton
        label="Animate"
        ariaLabel="Character animations"
        title={videosOn ? "Turn off character animations" : "Play character animations"}
        iconOnly
        icon={Sparkles}
        active={videosOn}
        onClick={() => setVideosEnabled(!videosOn)}
      />
    </div>
  );

  return (
    <>
      <div className="max-[399px]:hidden">{group}</div>
      <CompactToggle isDark={isDark}>{group}</CompactToggle>
    </>
  );
}

/** On narrow phones (under 400px) the three buttons fold into one; tapping it pops them out below. */
function CompactToggle({ isDark, children }: { isDark: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const Icon = isDark ? Moon : Sun;
  return (
    <div ref={root} className="relative min-[400px]:hidden">
      <button
        type="button"
        aria-label="Theme and animation settings"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center rounded-md border border-border bg-card/70 p-1.5 text-primary backdrop-blur-sm shadow-[2px_2px_0_color-mix(in_oklab,var(--foreground)_8%,transparent)]"
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
      </button>
      {open && <div className="absolute right-0 top-full z-50 pt-2">{children}</div>}
    </div>
  );
}

function IconButton({
  label,
  ariaLabel,
  title,
  iconOnly = false,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  ariaLabel?: string;
  title?: string;
  iconOnly?: boolean;
  icon: typeof Sun;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel ?? `${label} mode`}
      title={title}
      className={cn(
        "flex items-center gap-1.5 rounded-sm p-1 sm:p-1.5 lg:px-2.5 transition-all border",
        active
          ? "bg-background border-border text-primary"
          : "border-transparent text-muted-foreground opacity-50 hover:opacity-100",
      )}
    >
      <Icon
        className={cn("h-3 w-3 sm:h-4 sm:w-4", active && "anim-blink")}
        strokeWidth={2.5}
        style={active ? { filter: "drop-shadow(0 0 5px var(--primary))" } : undefined}
      />
      <span className={cn("hidden font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] leading-none", !iconOnly && "lg:inline")}>
        {label}
      </span>
    </button>
  );
}
