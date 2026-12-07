"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@stone/types";
import { Button } from "@stone/ui";
import { transitionBuyerOrderAction } from "@/features/buyer/actions";
import { Sheet } from "@/components/ui/sheet";

interface BuyerOrderActionsProps {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  sellerBusinessName: string;
}

export function BuyerOrderActions({
  orderId,
  orderNumber,
  status,
  sellerBusinessName,
}: BuyerOrderActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [cancelNotes, setCancelNotes] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await transitionBuyerOrderAction({
        orderId,
        newStatus: "cancelled",
        notes: cancelNotes.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error || "Failed to cancel order.");
        return;
      }

      setShowCancelModal(false);
      setSuccess(`Order ${orderNumber} has been cancelled.`);
      router.refresh();
    });
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await transitionBuyerOrderAction({
        orderId,
        newStatus: "delivered",
        notes: deliveryNotes.trim() || "Consignment received and verified by buyer",
      });

      if (!res.success) {
        setError(res.error || "Failed to confirm delivery.");
        return;
      }

      setShowDeliverModal(false);
      setSuccess(`Delivery confirmed for order ${orderNumber}.`);
      router.refresh();
    });
  };

  if (status !== "pending_payment" && status !== "dispatched") {
    return null;
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
          role="status"
        >
          {success}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {status === "pending_payment" && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setShowCancelModal(true);
            }}
          >
            Cancel order
          </Button>
        )}

        {status === "dispatched" && (
          <Button
            type="button"
            variant="accent"
            size="sm"
            disabled={isPending}
            onClick={() => {
              setError(null);
              setShowDeliverModal(true);
            }}
          >
            Confirm delivery
          </Button>
        )}
      </div>

      <Sheet
        open={showCancelModal}
        onClose={() => {
          if (!isPending) setShowCancelModal(false);
        }}
        title={`Cancel order ${orderNumber}?`}
        description={
          <>
            We will let <strong className="font-semibold text-stone-900">{sellerBusinessName}</strong> know. This cannot be undone.
          </>
        }
      >
        <form onSubmit={handleCancelSubmit} className="space-y-5">
          <div>
            <label htmlFor="cancel-notes" className="label-base">
              Reason <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <textarea
              id="cancel-notes"
              rows={3}
              value={cancelNotes}
              onChange={(e) => setCancelNotes(e.target.value)}
              placeholder="e.g. Project postponed"
              className="input-base h-auto py-3"
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button type="button" className="btn-ghost" disabled={isPending} onClick={() => setShowCancelModal(false)}>
              Keep order
            </button>
            <Button type="submit" variant="destructive" loading={isPending}>
              Cancel order
            </Button>
          </div>
        </form>
      </Sheet>

      <Sheet
        open={showDeliverModal}
        onClose={() => {
          if (!isPending) setShowDeliverModal(false);
        }}
        title={`Confirm delivery of ${orderNumber}`}
        description="Confirm only after the stone has reached your site and you have checked it."
      >
        <form onSubmit={handleDeliverySubmit} className="space-y-5">
          <div>
            <label htmlFor="delivery-notes" className="label-base">
              Notes <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <textarea
              id="delivery-notes"
              rows={3}
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="e.g. All crates received in good condition"
              className="input-base h-auto py-3"
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button type="button" className="btn-ghost" disabled={isPending} onClick={() => setShowDeliverModal(false)}>
              Not yet
            </button>
            <button type="submit" className="btn-primary" disabled={isPending}>
              {isPending ? "Saving…" : "Yes, received"}
            </button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}

