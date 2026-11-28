"use client";

import posthog from "posthog-js";
import { posthogLogs } from "@/lib/posthog-logs";
import { WhatsAppIcon } from "./icons";

export function ProductOrderButton({
  href,
  productName,
  productPrice,
  productSlug,
}: {
  href: string;
  productName: string;
  productPrice?: string;
  productSlug: string;
}) {
  return (
    <a
      id="order-primary"
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => {
        posthog.capture("product_whatsapp_order_opened", {
          product_name: productName,
          product_price_available: Boolean(productPrice),
          product_slug: productSlug,
          source: "product_details",
        });
        posthogLogs.info("product WhatsApp order opened", {
          event: "product_whatsapp_order_opened",
          product_slug: productSlug,
          product_price_available: Boolean(productPrice),
          source: "product_details",
        });
      }}
      className="eyebrow mt-10 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-red text-paper transition-colors duration-300 ease-ui hover:bg-red-deep"
    >
      <WhatsAppIcon className="h-4 w-4" />
      Order on WhatsApp
    </a>
  );
}
