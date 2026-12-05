import type { CSSProperties } from "react";

// Shows a photo without the usual ways to save it: no right-click menu, no dragging it out,
// no long-press "Save image" on phones, and a clear layer on top so clicks never reach the <img>.
// (Nothing on a web page can stop a screenshot, so the files themselves are small web copies.)
export function ProtectedImage({ src, alt, className = "", style, eager }: {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
}) {
  return (
    <span
      className={`relative block select-none ${className}`}
      style={{ WebkitTouchCallout: "none", ...style } as CSSProperties}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="pointer-events-none block h-full w-full object-contain"
      />
      <span aria-hidden className="absolute inset-0" />
    </span>
  );
}
