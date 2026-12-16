import { FooterPopover } from "@/components/FooterPopover";

// Footer "Newsletter": opens a small sign-up card in place, so nobody has to leave the page. Hover (mouse),
// click, tap or Enter opens it; once you click into it, type, or opened it with a click/tap, it stays until you
// close it (×, Escape, clicking outside, or submitting), so it never vanishes halfway through an email
// (see FooterPopover). The form posts straight to Substack, which confirms in a new tab. The full page at
// /newsletter stays for sharing.
export const SUBSTACK = "https://sleepoverxyz.substack.com";

export function NewsletterPopover({ className = "", side = "top" }: { className?: string; side?: "top" | "bottom" }) {
  return (
    <FooterPopover label="Newsletter" className={className} side={side} contentClassName="w-[min(92vw,340px)] p-5">
      {(close) => (
        <>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">☼ Newsletter</p>
        <p className="mt-1 font-display text-2xl uppercase italic leading-none tracking-tight">Sleepover</p>
        <p className="mt-2 text-[13px] normal-case leading-relaxed tracking-normal text-foreground/80">
          How we connect in modern life: to ourselves, to each other, and to the places we live. Every other Thursday
          (…or something like that).
        </p>
        <form action={`${SUBSTACK}/api/v1/free?nojs=true`} method="post" target="_blank" onSubmit={() => setTimeout(close, 300)}
          className="mt-4 flex flex-col gap-2">
          <label htmlFor="nl-pop-email" className="sr-only">Email</label>
          <input id="nl-pop-email" type="email" name="email" required autoComplete="email" placeholder="you@email.com"
            className="rounded-md border border-border bg-background/70 px-3 py-2.5 text-sm normal-case tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
          <button type="submit"
            className="rounded-md bg-primary px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90">
            Join the sleepover →
          </button>
        </form>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          Free · Or read it at{" "}
          <a href="https://www.sleepover.life/" target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-primary">sleepover.life ↗</a>
        </p>
        </>
      )}
    </FooterPopover>
  );
}
