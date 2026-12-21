import type { SampleGroup } from "@/data/resume";

/** Grouped lists of outside links (launch pages, blogs, campaign posts). */
export function WorkSamples({ groups, color }: { groups: SampleGroup[]; color?: string }) {
  return (
    <div className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2">
      {groups.map((g) => (
        <div key={g.title} className="print:break-inside-avoid">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{g.title}</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-snug">
            {g.items.map((it) => (
              <li key={it.url} className="flex gap-2">
                <span aria-hidden style={color ? { color } : undefined} className={color ? "" : "text-primary"}>▸</span>
                <a
                  href={it.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group text-foreground/85 hover:text-foreground"
                >
                  <span className="underline decoration-dotted underline-offset-4 group-hover:decoration-solid">{it.label}</span>{" "}
                  <span className="text-muted-foreground">({it.org})</span> <span aria-hidden className="text-muted-foreground">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
