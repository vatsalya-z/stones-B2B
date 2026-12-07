/**
 * Brand graphics. All shapes come from the Facet Stone mark (cut lines that meet
 * at one point) or from marble veining (long, soft curves). Purely decorative:
 * every element is aria-hidden and pointer-events-none.
 */
import { cn } from "@stone/ui";

/** Fine facet cut lines radiating from one point, like the logo's cuts. */
export function FacetLines({ className }: { className?: string }) {
  const cx = 420;
  const cy = 260;
  const ends: Array<[number, number]> = [
    [0, 40], [120, -20], [300, -40], [520, -30], [760, 0], [880, 140],
    [900, 360], [780, 560], [520, 620], [260, 600], [40, 520], [-40, 300],
  ];
  return (
    <svg
      viewBox="0 0 840 560"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    >
      {ends.map(([x, y], i) => (
        <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <polygon
        points="170,330 250,140 440,90 570,220 530,430 330,500"
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Long soft curves, like veins in polished marble. */
export function VeinLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 600"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    >
      <path d="M-50 420 C 200 300, 380 520, 620 380 S 1000 180, 1260 300" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <path d="M-50 470 C 240 360, 420 560, 660 430 S 1040 240, 1260 360" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
      <path d="M-50 140 C 160 220, 360 60, 560 150 S 920 300, 1260 120" stroke="currentColor" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
      <path d="M300 -20 C 340 120, 260 260, 380 360 S 520 560, 480 640" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * A soft curve that joins two sections. Put it at the bottom of a section and
 * give it the text colour of the NEXT section's background, e.g. text-white.
 */
export function CurveEdge({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      className={cn("pointer-events-none block h-8 w-full sm:h-12 lg:h-16", flip && "rotate-180", className)}
      aria-hidden="true"
    >
      <path d="M0 64 C 360 0, 1080 0, 1440 64 Z" fill="currentColor" />
    </svg>
  );
}

/** Small dotted grid used behind cards and images for texture. */
export function DotGrid({ className }: { className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute", className)} width="160" height="160" aria-hidden="true">
      <defs>
        <pattern id="sd-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="160" height="160" fill="url(#sd-dots)" />
    </svg>
  );
}

/** The tiny facet diamond used as a bullet / eyebrow marker. */
export function FacetDot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={cn("h-2.5 w-2.5", className)} aria-hidden="true">
      <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="currentColor" />
    </svg>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("type-eyebrow inline-flex items-center gap-2", className)}>
      <FacetDot className="text-sand-500" />
      {children}
    </p>
  );
}
