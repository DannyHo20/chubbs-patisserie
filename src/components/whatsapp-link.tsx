"use client";

import type { ComponentPropsWithoutRef } from "react";
import { site } from "@/data/site";
import { captureAnalytics, type WhatsAppContext } from "@/lib/analytics";

type WhatsAppLinkProps = WhatsAppContext &
  Pick<ComponentPropsWithoutRef<"a">, "id" | "className" | "tabIndex" | "aria-hidden" | "children">;

function whatsappHref(product?: WhatsAppContext["product"]) {
  const message = product
    ? `Hi Chubbs! I’d like to order the ${product.name}.`
    : "Hi Chubbs! I’d like to place an order.";
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppLink({
  placement,
  product,
  id,
  className,
  tabIndex,
  "aria-hidden": ariaHidden,
  children,
}: WhatsAppLinkProps) {
  const capture = () => {
    if (product) captureAnalytics({ name: "whatsapp_clicked", placement, product });
    else captureAnalytics({ name: "whatsapp_clicked", placement });
  };

  return (
    <a
      id={id}
      className={className}
      tabIndex={tabIndex}
      aria-hidden={ariaHidden}
      href={whatsappHref(product)}
      target="_blank"
      rel="noopener"
      onClick={(event) => {
        if (event.button === 0) capture();
      }}
      onAuxClick={(event) => {
        if (event.button === 1) capture();
      }}
    >
      {children}
    </a>
  );
}
