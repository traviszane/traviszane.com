import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "./ThemeToggle";
import { SocialLinks } from "./SocialLinks";
import { InventoryMenu, navItemCls } from "./InventoryMenu";

export function SiteHeader() {
  return (
    <header className="relative z-30 flex items-center justify-between gap-3 px-4 py-5 sm:gap-4 sm:px-6 md:px-10">
      <Link to="/" className="group flex min-w-0 flex-col">
        <span className="font-display text-xl uppercase italic tracking-wide text-foreground group-hover:text-primary transition-colors">
          <span className="text-primary not-italic inline-block align-middle -translate-y-[2px]">☷</span>&nbsp;TRAVIS&nbsp;ZANE
        </span>
        <span className="w-0 min-w-full sm:w-auto sm:min-w-0 pl-[23px] font-mono text-[7px] leading-tight tracking-[0.04em] sm:text-[7px] md:text-[8px] lg:text-[10px] lg:tracking-[0.12em] sm:whitespace-nowrap text-muted-foreground/70">
          Storyteller and systems-maker.
        </span>
      </Link>

      <nav className="absolute left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-4">
        <SocialLinks />
        <span aria-hidden className="h-4 w-px bg-border" />
        <InventoryMenu />
        <Link to="/about" className={navItemCls}>About</Link>
      </nav>

      <div className="flex flex-1 items-center justify-center gap-4 sm:hidden">
        <InventoryMenu />
        <Link to="/about" className={navItemCls}>About</Link>
      </div>

      <div className="flex shrink-0 items-center">
        <ThemeToggle />
      </div>
    </header>
  );
}
