import * as React from "react";

/**
 * StonesDekho brand — "Facet Stone" mark, Quarry Green + Sandstone palette.
 *
 * The mark is a rough-cut stone in limestone with one sandstone facet, on a
 * quarry-green tile. Colours match packages/ui/tailwind-preset.mjs.
 * The same geometry is in every app's icon.svg and the generated favicons/PNGs
 * (docs/brand/README.md); keep them in sync if the mark changes.
 */

export const BRAND = {
  name: "StonesDekho",
  green: "#1F4D3F",
  greenText: "#1F6B55",
  sand: "#C99A5B",
  sandOnDark: "#DDBD8E",
  limestone: "#F4EADB",
  ink: "#18231F",
} as const;

/** 64-unit geometry, shared with icon.svg. */
export const BRAND_MARK_PATHS = {
  stone: "M13 36L21 17L40 12L53 25L49 46L29 53Z",
  facet: "M21 17L40 12L31 31Z",
  cuts: "M31 31L13 36M31 31L53 25M31 31L49 46M31 31L29 53M31 31L21 17M31 31L40 12",
} as const;

export interface BrandMarkProps extends React.SVGProps<SVGSVGElement> {
  /** Rendered size in px (square). */
  size?: number;
  /** Draw only the stone, without the green tile (for use on green surfaces). */
  bare?: boolean;
}

export function BrandMark({ size = 32, bare = false, ...props }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {bare ? null : <rect width="64" height="64" rx="14" fill={BRAND.green} />}
      <path d={BRAND_MARK_PATHS.stone} fill={BRAND.limestone} />
      <path d={BRAND_MARK_PATHS.facet} fill={BRAND.sand} />
      <path
        d={BRAND_MARK_PATHS.cuts}
        fill="none"
        stroke={BRAND.green}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface BrandLogoProps {
  /** Optional line under the wordmark, e.g. "Seller Portal". */
  subtitle?: string;
  /** Use light text on dark backgrounds. */
  inverted?: boolean;
  markSize?: number;
  /** Wordmark size class; defaults to text-xl. */
  textClassName?: string;
  className?: string;
}

export function BrandLogo({
  subtitle,
  inverted = false,
  markSize = 32,
  textClassName = "text-xl",
  className,
}: BrandLogoProps) {
  return (
    <span className={["inline-flex items-center gap-2.5", className].filter(Boolean).join(" ")}>
      <BrandMark size={markSize} className="shrink-0" />
      <span className="flex flex-col leading-none">
        <span
          className={[
            textClassName,
            "font-bold tracking-tight",
            inverted ? "text-white" : "text-stone-900",
          ].join(" ")}
        >
          Stones<span className={inverted ? "text-sand-300" : "text-brand-600"}>Dekho</span>
        </span>
        {subtitle ? (
          <span
            className={["mt-1 text-xs font-medium", inverted ? "text-stone-400" : "text-stone-500"].join(" ")}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
