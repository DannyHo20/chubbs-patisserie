import type { Product } from "@/data/products";

export type AnalyticsProduct = Pick<Product, "slug" | "name">;

export type WhatsAppContext =
  | { placement: "header" | "hero" | "how_to_order" | "footer" | "floating_order" | "not_found"; product?: never }
  | { placement: "product_primary" | "product_allergens" | "product_sticky"; product: AnalyticsProduct };

type AnalyticsEvent =
  | { name: "menu_viewed" }
  | { name: "product_viewed"; product: AnalyticsProduct }
  | ({ name: "whatsapp_clicked" } & WhatsAppContext);

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
export const analyticsEnabled = Boolean(projectToken);

const productFields = ["product_slug", "product_name"] as const;
const eventFields = {
  menu_viewed: [],
  product_viewed: productFields,
  whatsapp_clicked: ["placement", ...productFields],
} as const satisfies Record<AnalyticsEvent["name"], readonly string[]>;

type WireProperties<Name extends AnalyticsEvent["name"]> = Record<(typeof eventFields)[Name][number], string>;

function isAnalyticsEventName(name: string): name is AnalyticsEvent["name"] {
  return Object.hasOwn(eventFields, name);
}

function projectProduct({ slug, name }: AnalyticsProduct) {
  return { product_slug: slug, product_name: name } satisfies WireProperties<"product_viewed">;
}

let client: Promise<typeof import("posthog-js").default | null> | undefined;

export function initializeAnalytics() {
  if (!projectToken || typeof window === "undefined") return;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const privacySignals = [
    browser.doNotTrack,
    browser.globalPrivacyControl,
    browser.msDoNotTrack,
    (window as Window & { doNotTrack?: string }).doNotTrack,
  ];
  if (privacySignals.some((signal) => /^(1|true|yes)$/.test(String(signal)))) return;

  const token = projectToken;

  return client ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init(token, {
      api_host: "https://us.i.posthog.com",
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_exceptions: false,
      capture_performance: false,
      capture_heatmaps: false,
      rageclick: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      person_profiles: "never",
      persistence: "memory",
      respect_dnt: true,
      save_campaign_params: false,
      save_referrer: false,
      before_send: ({ event: name, properties, timestamp, uuid }) => {
        if (!properties || !isAnalyticsEventName(name)) return null;

        // Keep only funnel fields and anonymous SDK bookkeeping, not SDK attribution or URL data.
        const allowed = [
          "token", "distinct_id", "$session_id", "$lib", "$lib_version", "$process_person_profile",
          ...eventFields[name],
        ];
        return {
          event: name,
          timestamp,
          uuid,
          properties: {
            ...Object.fromEntries(allowed.filter((key) => key in properties).map((key) => [key, properties[key]])),
            $geoip_disable: true,
          },
        };
      },
    });
    return posthog;
  }).catch(() => {
    console.warn("Chubbs analytics could not initialize.");
    return null;
  });
}

export function captureAnalytics(event: AnalyticsEvent) {
  const posthog = initializeAnalytics();
  if (!posthog) return;
  void posthog
    .then((sdk) => {
      if (!sdk) return;
      switch (event.name) {
        case "menu_viewed":
          sdk.capture(event.name, {} satisfies WireProperties<typeof event.name>);
          break;
        case "product_viewed":
          sdk.capture(event.name, projectProduct(event.product));
          break;
        case "whatsapp_clicked": {
          const general = { placement: event.placement } satisfies Omit<
            WireProperties<typeof event.name>,
            (typeof productFields)[number]
          >;
          const properties = event.product
            ? { ...general, ...projectProduct(event.product) } satisfies WireProperties<typeof event.name>
            : general;
          sdk.capture(event.name, properties, { send_instantly: true });
          break;
        }
        default:
          event satisfies never;
      }
    })
    .catch(() => console.warn("Chubbs analytics could not capture an event."));
}
