"use client";

import { Button, ErrorState } from "@stone/ui";

export default function SellerMessagesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-8">
      <ErrorState
        title="Could not load messages"
        description="Something went wrong while loading your messages. Please try again."
        action={
          <Button variant="primary" onClick={reset}>
            Retry Loading
          </Button>
        }
      />
    </div>
  );
}

