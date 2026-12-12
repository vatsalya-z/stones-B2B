import { BrandMark, cn } from "@stone/ui";

/**
 * Shown where we have no true photo of a stone. Never swap in a photo of a
 * different stone instead (see MISLABELLED_IMAGES in lib/images.ts).
 */
export function StonePlaceholder({
  label,
  markSize = 56,
  className,
}: {
  label?: string;
  markSize?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-700 to-brand-950 text-center",
        className,
      )}
      aria-hidden="true"
    >
      <BrandMark bare size={markSize} className="opacity-90" />
      {label ? (
        <span className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-sand-300">
          {label}
        </span>
      ) : null}
    </div>
  );
}
