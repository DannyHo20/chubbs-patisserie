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

## Security

Run `bun audit` before releasing. CI checks the locked dependencies, including the tools that build and deploy the site. Update Next.js and `eslint-config-next` together within the supported release line.

Cloudflare Pages reads `public/_headers` from the static export. The content security policy permits inline Next.js bootstrap scripts and inline styles used by the storefront. External scripts are limited to the Cloudflare Web Analytics beacon; outbound analytics connections are limited to Cloudflare and the US PostHog ingestion host. Verify the policy on the built site through Wrangler, then check the headers and analytics again on the deployed hostname.

## PostHog analytics

The production build requires the repository Actions variable `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`. Use the US PostHog project's public token, not a personal API key. Next.js embeds the value at build time, so changing it takes effect on the next production build and deploy. Pull request and local builds omit it by default and do not initialize PostHog.

Build a funnel in PostHog with these events:

1. `menu_viewed` fires when the menu section first enters the viewport on a homepage visit. Scrolling away and back or changing the hash does not count as a new visit.
2. `product_viewed` fires once per visit to a product page, not on prefetch. It includes `product_slug` and `product_name`.
3. `whatsapp_clicked` records a click or keyboard activation on an order link, not an order or a sent message. The site sends the event without waiting for the analytics batch or delaying the WhatsApp handoff. Use `placement` to compare links, or filter for `product_slug` on product-specific links. General order links do not include product fields.

The funnel uses an anonymous ID kept in memory. A full reload or a new tab starts a new ID. The site honors Do Not Track and Global Privacy Control and does not send page URLs, referrers, campaign parameters, WhatsApp destinations or messages in event data. Replay, autocapture, automatic pageviews and person profiles are off. Enable **Discard IP data** in the PostHog project settings if IP addresses must not be retained at ingestion.

For local analytics testing, use a fake token and intercept all PostHog requests in the test browser before opening the static preview. Do not send test data to the production project.

## Cloudflare Pages

Public site: https://chubbs-patisserie.pages.dev

This Direct Upload project uses the **Build and deploy** workflow (`.github/workflows/deploy.yml`). Keep it disabled between releases. For an approved release, enable it before opening the pull request. If the pull request is already open and the current head has no run, close and reopen it after enabling the workflow. Require a green build on the current head before merging. While enabled, pull requests run the checks without deploying, and a push to `main` builds and deploys production.

Confirm that the merged commit's workflow succeeded. Check the live response headers, product navigation, and PostHog events in the intended project, then disable the workflow and verify its state. If a release is aborted, disable the workflow to stop new triggers, cancel any outstanding runs owned by that release, and confirm they are terminal. If an upload started, verify what Cloudflare published.

Before adding the deploy secret or enabling the workflow, verify **Settings → Environments → production → Deployment branches and tags** uses **Selected branches and tags** with exactly one branch rule, `main`, and no tag rules. Set the `production` environment secret `CLOUDFLARE_PAGES_DEPLOY_TOKEN` to a Cloudflare API token scoped to the account hosting this site, with only *Account · Cloudflare Pages · Edit*. Do not store a copy as a repository secret. If it leaks, revoke it in Cloudflare and replace the environment secret.

When cutting over from the repository secret, leave the workflow disabled until any earlier deployment runs are terminal, the environment secret is in place, and the old repository secret is removed. If using a newly issued token, retire the old Cloudflare token after confirming it is not shared with another workflow. A deploy retry requires the existing build artifact. If it has expired, rerun the full workflow only for the current `main` commit.

Use the GitHub Actions workflow for production releases so the dependency audit, lint, static build, and PostHog configuration checks run before upload. To test a build without deploying, use the local Wrangler preview. Keep credentials and local Wrangler state out of Git.
