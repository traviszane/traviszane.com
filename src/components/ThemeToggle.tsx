import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  // Lock every blink animation on the page to the same clock so they pulse in unison.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.getAnimations().forEach((a) => {
        if ((a as CSSAnimation).animationName === "blink") a.startTime = 0;
      });
    });
    return () => cancelAnimationFrame(id);
  }, [theme]);

  return (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex items-center gap-0.5 rounded-md border border-border bg-card/70 p-0.5 backdrop-blur-sm shadow-[2px_2px_0_color-mix(in_oklab,var(--foreground)_8%,transparent)]"
    >
      <IconButton label="Dark" icon={Moon} active={isDark} onClick={() => { if (!isDark) toggle(); }} />
      <IconButton label="Light" icon={Sun} active={!isDark} onClick={() => { if (isDark) toggle(); }} />
    </div>
  );
}

function IconButton({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof Sun;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${label} mode`}
      className={cn(
        "flex items-center gap-1.5 rounded-sm px-2 py-1.5 sm:px-2.5 transition-all border",
        active
          ? "bg-background border-border text-primary"
          : "border-transparent text-muted-foreground opacity-50 hover:opacity-100",
      )}
    >
      <Icon
        className={cn("h-4 w-4", active && "anim-blink")}
        strokeWidth={2.5}
        style={active ? { filter: "drop-shadow(0 0 5px var(--primary))" } : undefined}
      />
      <span className="hidden font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] leading-none sm:inline">
        {label}
      </span>
    </button>
  );
}
