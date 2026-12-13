"use client";

import { useState } from "react";
import { Button } from "@stone/ui";

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void> | void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  requiresReason?: boolean;
  reasonPlaceholder?: string;
  reasonMinLength?: number;
  reasonLabel?: string;
  /** One-tap answers that fill the reason box. */
  reasonSuggestions?: string[];
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDestructive = false,
  requiresReason = false,
  reasonPlaceholder = "Provide a mandatory reason (at least 10 characters)...",
  reasonMinLength = 10,
  reasonLabel = "Reason / Feedback",
  reasonSuggestions,
}: ConfirmationModalProps) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (requiresReason && reason.trim().length < reasonMinLength) {
      setError(`Please write at least ${reasonMinLength} characters in "${reasonLabel}".`);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirm(reason.trim() || undefined);
      setReason("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Action failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 transition-opacity"
        onClick={() => !isSubmitting && onClose()}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-xl border border-stone-200 bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-stone-900">{title}</h3>
        <p className="mt-2 text-xs leading-relaxed text-stone-500">{description}</p>

        {requiresReason && (
          <div className="mt-4">
            <label className="block text-xs font-medium text-stone-700">
              {reasonLabel} <span className="text-amber-500">*</span>
            </label>
            {reasonSuggestions && reasonSuggestions.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-2">
                {reasonSuggestions.map((text) => (
                  <Button
                    key={text}
                    type="button"
                    variant={reason === text ? "accent" : "secondary"}
                    size="sm"
                    onClick={() => {
                      setReason(text);
                      setError(null);
                    }}
                  >
                    {text}
                  </Button>
                ))}
              </div>
            )}
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              className="mt-1.5 w-full rounded-lg border border-stone-300 bg-stone-50 p-3 text-xs text-stone-800 placeholder-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <div className="mt-1 flex justify-between text-xs text-stone-500">
              <span>{reason.trim().length} / {reasonMinLength} min chars</span>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            size="sm"
            disabled={isSubmitting}
            onClick={() => {
              setReason("");
              setError(null);
              onClose();
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={isDestructive ? "destructive" : "accent"}
            size="sm"
            loading={isSubmitting}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

