---
name: Storefront release audit
description: Run a defensive security review before publishing the Chubbs static storefront or changing its dependencies, Cloudflare Pages headers, analytics, or release workflow.
---

# Storefront release audit

Use the source-first and independent-review approach from [Cloudflare's security audit skill](https://github.com/cloudflare/security-audit-skill). This project skill is a focused defensive adaptation, not the upstream audit harness.

1. Record the candidate revision, deployment target, and evidence boundaries. Map the public HTML and assets, browser analytics, external navigation, CI permissions, and the Cloudflare upload. Do not infer production settings from source alone.
2. Review browser behavior, build and release dependencies, and deployment configuration independently. Use read-only review, advisory checks, and existing benign local fixtures. Do not develop exploits, probe for vulnerabilities on live infrastructure, or read token values.
3. Confirm findings with a second reviewer or deterministic evidence. Separate confirmed defects, hardening opportunities, and unknown provider settings. Fix release-blocking defects and repeat the checks on the candidate release.
4. Before merge, verify the frozen install, dependency audit, lint, static build, the published-header policy in local Wrangler, and storefront behavior with and without fixture analytics. Record checks on the exact PR head and confirm that PR jobs cannot deploy.
5. Separate the audit from release authorization. Once there is explicit approval, follow the [Cloudflare Pages release procedure](../../../README.md#cloudflare-pages), including disabling the workflow after verification. Use ordinary smoke checks and never send a WhatsApp message during verification.
