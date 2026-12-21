import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "./ThemeToggle";
import { SocialLinks } from "./SocialLinks";
import { InventoryMenu, navItemCls } from "./InventoryMenu";

export function SiteHeader() {
  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-3 py-5 min-[400px]:gap-3 min-[400px]:px-4 sm:gap-4 sm:px-6 md:px-10">
      <Link to="/" className="group flex min-w-0 shrink-0 flex-col">
        <span className="whitespace-nowrap font-display text-lg min-[400px]:text-xl uppercase italic tracking-wide text-foreground group-hover:text-primary transition-colors">
          <span className="text-primary not-italic inline-block align-middle -translate-y-[2px]">☷</span>&nbsp;TRAVIS&nbsp;ZANE
        </span>
        <span className="w-0 min-w-full sm:w-auto sm:min-w-0 pl-[21px] min-[400px]:pl-[23px] font-mono text-[8px] leading-tight tracking-[0.04em] sm:text-[8px] md:text-[9px] lg:text-[10px] lg:tracking-[0.12em] sm:whitespace-nowrap text-muted-foreground/70">
          Storyteller and systems-maker.
        </span>
      </Link>

      <nav className="hidden sm:flex min-w-0 flex-1 items-center justify-center gap-3 md:gap-4 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:flex-none">
        <SocialLinks className="hidden md:flex" />
        <span aria-hidden className="hidden h-4 w-px bg-border md:block" />
        <Link to="/resume" className={navItemCls}>Resume</Link>
        <Link to="/about" className={navItemCls}>About</Link>
        <InventoryMenu />
      </nav>

      <div className="flex flex-1 items-center justify-center gap-1.5 min-[400px]:gap-2.5 sm:hidden">
        <Link to="/resume" className={navItemCls}>Resume</Link>
        <Link to="/about" className={navItemCls}>About</Link>
        <InventoryMenu align="right" />
      </div>

      <div className="flex shrink-0 items-center">
        <ThemeToggle />
      </div>
    </header>
  );
}
