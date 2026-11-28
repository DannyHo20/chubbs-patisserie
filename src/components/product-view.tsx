"use client";

import { useEffect, useRef } from "react";
import { captureAnalytics, type AnalyticsProduct } from "@/lib/analytics";

export function ProductView({ product }: { product: AnalyticsProduct }) {
  const captured = useRef(false);

  useEffect(() => {
    if (captured.current) return;
    captured.current = true;
    captureAnalytics({ name: "product_viewed", product });
  }, [product]);

  return null;
}
