"use client";

import { useEffect } from "react";
import { trackViewItem } from "@/lib/analytics/gtag";

export function ProductViewTracker({
  id,
  name,
  category,
}: {
  id: string;
  name: string;
  category?: string | null;
}) {
  useEffect(() => {
    trackViewItem({ id, name, category });
  }, [id, name, category]);

  return null;
}
