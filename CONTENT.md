# Make Money Optimizer — Content & Growth Notes

> **Writing or editing a post?** Use [docs/WRITING-A-POST.md](docs/WRITING-A-POST.md), the single authoritative how-to (front matter, categories, structure, affiliates, trust rules, checklist).

## Audience

Canadians who want to **start and run specific side hustles** (online and offline) — need-to-know details, best practices, and tips. Take-home pay and tax are a secondary focus.

## Tone

- Practical, clear, trustworthy; how-to first
- No fake earnings, no “guaranteed income,” no scammy gold-rush vibes
- Canadian-friendly: named platforms, local marketplaces, CAD mindset; CRA/admin as supporting notes
- Disclose affiliates; separate education from promotion
- Public byline uses **Andrew** only (never full name). No “we tested,” no Reddit, no casino/sportsbook content

## Content categories

### 1. Side Hustles (primary collection)

Hustle playbooks: how the work runs in Canada, what you need to start, best practices, tips, costs, and risks.

Examples:

- Gig / delivery apps (Uber, DoorDash, Flex, Instacart)
- Local services (snow, cleaning, dog walking)
- Marketplace reselling and freelancing

### 2. Guides

Process frameworks and **supporting** tax/money explainers (CRA, GST/HST, CPP, set-asides) that sit beside hustle playbooks.

### 3. Trust / policy pages

About, Contact, Affiliate Disclosure, Privacy, Terms — keep visible in footer for retention and SEO trust.

### 4. Hubs

- `/side-hustles` — full index + tag chips
- `/guides` — filtered guide landing + links back to hustles

## Sample articles (v1)

All marked `sample: true` in frontmatter:

| Slug | Category | Angle |
|------|----------|-------|

## Future monetization hooks

### Ads

- Placeholder components: `AdSlot` (`data-ad-slot`) on home, hubs, and articles. They are gated by `ADS_ENABLED` in `src/lib/site.ts` (currently `false`, so the component renders nothing). Set it to `true` to restore the reserved placements.
- Prefer fewer, well-placed units (below hero, in-article) to protect Core Web Vitals and trust.
- Update Privacy Policy before enabling ad cookies/networks.

### Affiliates

- Disclosure page + footer note already present.
- When adding product/tool links: label in-copy, prefer Canadian-relevant tools, never invent results.
- Track with UTM + affiliate dashboards later.

### Digital ebooks / products

- Natural lead-ins: “starter checklists,” tax-record templates, niche pitch swipe files.
- Soft CTA via newsletter stub (`Newsletter` component) — wire to ConvertKit/Buttondown/etc. later.
- Landing pages can live under `/guides` or a future `/resources` route.

## SEO notes

- **Titles:** `[Primary topic] for Canadians` / benefit + audience; layout appends `| Make Money Optimizer` when needed.
- **Meta descriptions:** ~150–160 chars, Canadian angle, no hype claims.
- **Canonical:** every page via `BaseHead`; `site` set in `astro.config.mjs`.
- **OG + Twitter:** title, description, image (`/og-default.svg`).
- **Sitemap:** `@astrojs/sitemap` → `/sitemap-index.xml`; linked from `robots.txt`.
- **robots.txt:** allow all + sitemap URL.
- **JSON-LD:** Organization + WebSite on all pages; Article on article pages; CollectionPage on hubs.
- **RSS:** `/rss.xml` for content discovery.
- **Internal linking:** articles cross-link; hubs link to each other; related/next-read blocks on articles. Indexed hubs and seasonal winners should link into guides and category clusters that Search Console has only discovered from the sitemap.
- **Publishing pace (standing rule, 2026-10-28):** The 2026-10-28 Search Console review found about 468 sitemap URLs and most inspected pages still "Discovered - currently not indexed" or unknown. Until that crawl backlog clears, deepen existing indexed or near-indexed posts instead of publishing large batches of new thin guides.
- **URLs:** clean slugs under `/side-hustles/[slug]/`; `trailingSlash: 'always'` (Apache serves directory-format pages at the slash URL, so every canonical, sitemap entry and internal link must end in `/`). Internal MDX links use the slash form, e.g. `[guide](/side-hustles/slug/)`.
- **CWV-friendly:** minimal JS (mobile nav only), single CSS file with tokens, SVG icons/images with intrinsic dimensions, static HTML output.

## Retention notes

- **Above the fold:** home hero answers what/why + dual CTAs (hustles / guides).
- **Sticky header** with clear primary nav for exploration.
- **Category hubs** + tag chips encourage multi-article sessions.
- **Related articles** + “next reads” on every article.
- **Newsletter stub** in footer-adjacent sections and end-of-article (disabled inputs until provider wired).
- **Trust signals:** Canadian focus, sample labeling, affiliate disclosure, About/Contact always reachable.
- **Avoid bounce walls:** no fake countdowns, no forced popups in v1.

## Editorial checklist (per article)

Full pre-publish checklist: [docs/WRITING-A-POST.md](docs/WRITING-A-POST.md#9-pre-publish-checklist).

1. The title and the first two sentences answer the question and name Canada.
2. Every H2 is a reader question, followed immediately by a 1–3 sentence answer. Steps use H3s.
3. Every rule, rate, or platform requirement links a primary source. Unsourced figures are labelled as ranges to verify, or they are removed.
4. An illustrative example or a comparison table is present, and examples are labelled illustrative.
5. Affiliate links use `AffiliateLink`. The layout adds the full disclosure block at the bottom of the post only (no top-of-post affiliate note); do not place `AffiliateDisclosure` in the MDX.
6. The byline, AI-assistance note, and sources list are present (the layout adds the byline, note, sources, and author box).
7. `updatedDate` and `updateNote` are set when the content materially changes. BlogPosting dates match those fields.
8. The slug is readable and the meta description matches the article.
9. The guide is linked from its hub and from 2–3 related guides.
10. If the post covers limits, rates, or tax rules, note when it should be refreshed.
11. No invented statistics, quotes, anecdotes, or testimonials, and no “reviewed by Andrew” line.  

## Ad slot inventory (placeholders)

Hidden while `ADS_ENABLED` is `false` in `src/lib/site.ts`. The `<AdSlot>` calls remain in the layouts so they can be turned back on without putting the components back.

| Location | Component usage |
|----------|-----------------|
| Home below hero | `AdSlot` |
| Side hustles hub | `AdSlot` |
| Side hustles category hub | `AdSlot` |
| Guides hub | `AdSlot` |
| Article top / mid | `AdSlot` in `ArticleLayout` |

## AI agent discovery

- `/llms.txt` — site purpose, key URLs, citation guidance for agents
- `/posts.json` — machine-readable article index
- `/rss.xml` — feed for readers and tools
