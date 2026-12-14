# Agent notes (AGENTS.md; CLAUDE.md is a symlink to this file)

## Writing blog posts (Global Field Playbook standard, Dec 2026)

Before adding or editing anything in `src/content/articles/`, read **[docs/WRITING-A-POST.md](docs/WRITING-A-POST.md)** and **[docs/GLOBAL-CONTENT-ROADMAP.md](docs/GLOBAL-CONTENT-ROADMAP.md)**.

- **Scope:** Global side-hustle playbooks (USD baseline; no separate Regional Notes section).
- **Information Gain (Multi-Source Standard):** Cross-check at least **3 distinct source types** per playbook — Reddit communities, YouTube operator breakdowns, official platform docs/fee schedules, trade/seller forums, worker reviews (App Store/Trustpilot), operator podcasts, and empirical telemetry/pricing data (Gridwise, BLS, IRS/CRA, Thumbtack) — using `<StreetVerdict>`, `<OperatorTips>`, `<RealityTraps>`, and `<CommunitySources>`.
- **Uncapped `<OperatorTips>`:** Do **not** cap `<OperatorTips>` at 6–8 items — include as many distinct, high-value, non-redundant operator tips & tricks as verified research uncovers (use the optional `group` prop on tips when a list reaches 10+ items so it stays scannable).
- **Monetization (`<RecommendedTools>`):** Every playbook includes a researched `<RecommendedTools id="recommended-gear">` section outlining the optimal operator-vetted products, gear, software, and services with affiliate links routed via `src/lib/affiliate-placeholders.ts` (plus honest free options where appropriate).
- **Publishing pace (standing rule):** Publish **3–5 deeply researched Field Playbooks per week** — never mass-publish large batches of thin or split-cluster posts. One definitive playbook per hustle.
- **Trust rules:** Byline is `"Andrew"` only (never write `"Carrothers"` on the site), never fabricate personal anecdotes or stats, and keep affiliate tags out of `sources` frontmatter.
- **Verification:** `npm run build` and `npm run check:links` must pass with 0 errors.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.
