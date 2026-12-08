import type { ReactNode } from "react";
import { Breadcrumb, cn } from "@stone/ui";
import { CurveEdge, Eyebrow, FacetLines } from "@/components/brand/decor";

interface PageHeroProps {
  breadcrumb: Array<{ label: string; href?: string }>;
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  /** Buttons or a search box shown beside (desktop) or under (mobile) the title. */
  actions?: ReactNode;
  /** Extra content under the title row, e.g. filters. */
  children?: ReactNode;
  narrow?: boolean;
  /** Colour of the section below, so the curve blends into it. */
  curveClassName?: string;
  /** Keep phones short: hide the description below the sm breakpoint. */
  compactOnMobile?: boolean;
}

/** The one page header used by every inner page: same sizes, same graphic, same curve. */
export function PageHero({
  breadcrumb,
  title,
  eyebrow,
  description,
  actions,
  children,
  narrow = false,
  curveClassName = "text-white",
  compactOnMobile = false,
}: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-sand-50 via-stone-50 to-brand-50/60">
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 text-brand-800/[0.06] md:block">
        <FacetLines />
      </div>
      <div className={cn(narrow ? "container-narrow" : "container-wide", compactOnMobile ? "pb-8 pt-4" : "pb-10 pt-6", "sm:pb-14 sm:pt-8")}>
        <Breadcrumb items={breadcrumb} />
        <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <h1 className={cn("type-h1", eyebrow && "mt-2")}>{title}</h1>
            {description ? (
              <p className={cn("mt-3 text-base text-stone-600 sm:text-lg", compactOnMobile && "hidden sm:block")}>{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
        </div>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
      <CurveEdge className={cn("absolute inset-x-0 -bottom-px !h-6 sm:!h-8", curveClassName)} />
    </section>
  );
}
