# Chubbs Pâtisserie

A Next.js storefront for cakes and tarts, with WhatsApp ordering. Production is a static export hosted on Cloudflare Pages. There is no checkout, database or application server.

## Local development

```sh
bun install --frozen-lockfile
bun run dev
```

## Content

- Edit product descriptions, layers and optional prices in `src/data/products.ts`.
- Edit the WhatsApp contact and social links in `src/data/site.ts`.
- Store product photography in `public/images/` and logo assets in `public/brand/`.
- Keep images compressed. Static hosting does not run Next.js image optimization.
- Update `metadataBase` in `src/app/layout.tsx` when the public domain changes.

## Checks

```sh
bun run lint
bun run build
```

The build typechecks and writes the homepage, seven product pages and static assets to `out/`. Test the exported files and direct product URLs before publishing. `next start` is not used with a static export.

Run `bun run preview` after building to serve the exported site locally through Wrangler.

## PostHog analytics

The production build reads the repository Actions variable `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`. Use the US PostHog project's public token, not a personal API key. Next.js embeds the value at build time, so adding, changing or clearing it takes effect on the next production build and deploy. Without it, the site does not initialize PostHog. Pull request and local builds omit it by default.

Build a funnel in PostHog with these events:

1. `menu_viewed` fires when the menu section first enters the viewport on a homepage visit. Scrolling away and back or changing the hash does not count as a new visit.
2. `product_viewed` fires once per visit to a product page, not on prefetch. It includes `product_slug` and `product_name`.
3. `whatsapp_clicked` records a click or keyboard activation on an order link, not an order or a sent message. The site sends the event without waiting for the analytics batch or delaying the WhatsApp handoff. Use `placement` to compare links, or filter for `product_slug` on product-specific links. General order links do not include product fields.

The funnel uses an anonymous ID kept in memory. A full reload or a new tab starts a new ID. The site honors Do Not Track and Global Privacy Control and does not send page URLs, referrers, campaign parameters, WhatsApp destinations or messages in event data. Replay, autocapture, automatic pageviews and person profiles are off. Enable **Discard IP data** in the PostHog project settings if IP addresses must not be retained at ingestion.

For local analytics testing, use a fake token and intercept all PostHog requests in the test browser before opening the static preview. Do not send test data to the production project.

## Cloudflare Pages

Public site: https://chubbs-patisserie.pages.dev

This is a Direct Upload project deployed by GitHub Actions (`.github/workflows/deploy.yml`). Every pull request runs lint and the static build. Every push to `main` also deploys production.

The workflow needs a repository secret named `CLOUDFLARE_API_TOKEN`: a Cloudflare account API token with only the *Account · Cloudflare Pages · Edit* permission. Rotate it in Cloudflare and replace the secret if it leaks.

To deploy manually instead, authorize Wrangler from any device without sharing passwords or API tokens:

```sh
bunx wrangler login --device --browser=false --scopes account:read user:read pages:write
```

Build and deploy a checked-out production revision:

```sh
bun run build
CLOUDFLARE_ACCOUNT_ID=3ec23b7e16a1498b0f0864461d4832ee bunx wrangler pages deploy out --project-name chubbs-patisserie --branch main
```

`--branch main` publishes production. Use a different branch name for a preview. The account identifier is not a credential and is supplied through the environment because Pages configuration files do not accept `account_id`. Keep credentials and local Wrangler state out of Git.
