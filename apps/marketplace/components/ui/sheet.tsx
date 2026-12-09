"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@stone/ui";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Small element shown above the title, e.g. the brand logo or an icon. */
  badge?: ReactNode;
  children: ReactNode;
  /** Sticky footer, usually the submit button row. */
  footer?: ReactNode;
  /** md = 480px, lg = 600px wide on desktop. */
  size?: "md" | "lg";
}

const EASE = [0.22, 1, 0.36, 1] as const;

function useIsDesktop() {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

/**
 * The one popup used across the site: slides in from the right on desktop,
 * rises from the bottom on phones. Locks page scroll, closes on Esc or
 * backdrop click, and returns focus to whatever opened it.
 */
export function Sheet({ open, onClose, title, description, badge, children, footer, size = "md" }: SheetProps) {
  const [mounted, setMounted] = useState(false);
  const desktop = useIsDesktop();
  const titleId = useId();
  const descId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    const htmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      document.documentElement.style.overflow = htmlOverflow;
      lastFocus.current?.focus?.();
    };
  }, [open]);

  if (!mounted) return null;

  const panelMotion = desktop
    ? { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[70]" role="presentation">
          <motion.div
            className="absolute inset-0 bg-brand-950/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            {...panelMotion}
            transition={{ duration: 0.45, ease: EASE }}
            className={cn(
              "absolute flex flex-col bg-white shadow-2xl",
              desktop
                ? cn("inset-y-0 right-0 w-full border-l border-stone-200", size === "lg" ? "max-w-[600px]" : "max-w-[480px]")
                : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-4xl",
            )}
          >
            {!desktop ? <span className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-stone-300" aria-hidden="true" /> : null}

            <div className="relative shrink-0 overflow-hidden border-b border-stone-100 px-6 pb-5 pt-5 sm:px-7 sm:pt-7">
              <div
                className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-sand-100 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {badge ? <div className="mb-3">{badge}</div> : null}
                  <h2 id={titleId} className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
                    {title}
                  </h2>
                  {description ? (
                    <p id={descId} className="mt-1 text-sm text-stone-600">
                      {description}
                    </p>
                  ) : null}
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition-all hover:rotate-90 hover:border-stone-300 hover:text-stone-900"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-7">{children}</div>

            {footer ? (
              <div className="border-t border-stone-100 bg-white/95 px-6 py-4 backdrop-blur sm:px-7">{footer}</div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
