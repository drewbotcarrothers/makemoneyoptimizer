# Writing a Field Playbook for makemoneyoptimizer.com (Global Standard — Dec 2026)

**This is the authoritative guide for adding or editing any post in `src/content/articles/`.**

## Brand Positioning & Multi-Source Information Gain Model

Make Money Optimizer is a **global** side-hustle publication. Our job is to save readers 10+ hours of digging across the internet by synthesizing **what actually works, what real operators net after costs, and the non-obvious tips & traps** into one clean, street-tested **Field Playbook**.

- **Geographic scope:** Global English-speaking audience (USD baseline for global platforms; note regional availability and tax/mileage benchmarks across US, Canada, UK, Australia, and EU where relevant).
- **Multi-Source Research Standard (Minimum 3+ Distinct Source Types per Playbook):** Never rely on Reddit alone or generic encyclopedia summaries. Every playbook must cross-check at least **3 distinct source categories** from our 8 supported types:
  1. **`Reddit`** — Active practitioner subreddits (`r/doordash_drivers`, `r/sweatystartup`, `r/EtsySellers`, `r/RoverPetSitting`, `r/Flipping`).
  2. **`YouTube`** — Operator ride-alongs, pricing walkthroughs, and real shift/income breakdowns (skip hype/guru pitches).
  3. **`Official`** — Platform fee tables, pay models, policy changelogs, Creativity/AI standards, and Help Center rules.
  4. **`Data`** — Anonymized gig/industry telemetry (Gridwise, Solo, BLS OEWS wage data, IRS/CRA mileage benchmarks).
  5. **`Forum`** — Official seller/worker forums and blue-collar trade boards (Etsy Community, eBay Community, LawnSite, PWRA, Indie Hackers).
  6. **`Reviews`** — Recent 1–3 star App Store / Google Play / Trustpilot / Glassdoor mining to surface live pain points, waitlists, and ban triggers.
  7. **`Podcast`** — Unfiltered long-form operator interviews (*The Side Hustle Show*, *Sweaty Startup*, *The Rideshare Guy*, *Niche Pursuits*).
  8. **`Marketplace`** — Live public rate checks (Thumbtack pricing guides, eBay Sold listings, Rover/TaskRabbit/Upwork live rates).
- **One definitive playbook per hustle:** Do NOT split one hustle into `-startup-costs`, `-pricing`, `-first-client`, and `-mistakes` thin sub-pages. Everything a reader needs to decide and execute belongs in one powerhouse URL.
- **Publishing cadence:** Publish **3–5 deeply researched Field Playbooks per week** from [`docs/GLOBAL-CONTENT-ROADMAP.md`](./GLOBAL-CONTENT-ROADMAP.md) (`content-planning/global-126-side-hustles.csv`). Never mass-publish dozens of posts in a single week.

---

## 1. File Path, Slug & Categories

- File path: `src/content/articles/<slug>.mdx` (flat folder, `.mdx` extension).
- URL: `/side-hustles/<slug>/` (always end internal links with a trailing slash `/`).
- Slug naming: Lowercase, hyphenated, timeless, **global** (no `-canada` suffix, no year in slug): e.g., `doordash-side-hustle`, `dog-walking-side-hustle`, `facebook-marketplace-flipping`, `house-cleaning-side-hustle`, `etsy-digital-products`.

### The 9 Global Categories (`src/lib/categories.ts`)

| `category` | Hub URL | Covers |
|---|---|---|
| `gig-apps` | `/side-hustles/category/gig-apps/` | DoorDash, Uber Eats, Instacart, Uber/Lyft, Amazon Flex, Spark, TaskRabbit, Rover, Shipt |
| `local-services` | `/side-hustles/category/local-services/` | House cleaning, dog walking, lawn care, snow removal, handyman, car detailing, pressure washing, notary |
| `freelancing` | `/side-hustles/category/freelancing/` | Writing, VA, bookkeeping, tutoring, video editing, design, copywriting, web design |
| `reselling-ecommerce` | `/side-hustles/category/reselling-ecommerce/` | Facebook Marketplace flipping, eBay, furniture flipping, Poshmark/Depop, Amazon FBA, POD, Etsy handmade |
| `digital-products` | `/side-hustles/category/digital-products/` | Etsy printables, Notion templates, Amazon KDP, spreadsheets, courses, Canva kits |
| `content-creators` | `/side-hustles/category/content-creators/` | UGC, YouTube, faceless YouTube, Amazon Influencer, TikTok Shop, newsletters, SEO blogging |
| `marketing-sales` | `/side-hustles/category/marketing-sales/` | Social media management, local SEO/GBP, paid ads, email/Klaviyo, affiliate marketing, remote closing |
| `tech-ai` | `/side-hustles/category/tech-ai/` | AI automation (Zapier/Make/n8n), AI data annotation, Prolific/UserTesting, website care plans, micro-SaaS, 3D printing |
| `asset-rentals` | `/side-hustles/category/asset-rentals/` | Airbnb co-hosting, Turo car sharing, spare room/parking/storage rentals, equipment rentals, vending machines |

---

## 2. Front Matter Schema (`src/content.config.ts`)

Required fields:
- `title`: Crisp, high-CTR title (aim for **≤ 58 chars** so Google doesn't truncate it).
- `description`: 135–158 characters highlighting the real practitioner tips, realistic pay, and verdict.
- `pubDate`: `YYYY-MM-DD`
- `category`: One of the 9 slugs above.
- `tags`: 3–5 lowercase hyphenated tags.
- `sample`: Always `false`.
- `sources`: Array of `{ title, url, publisher }` covering the official docs, telemetry reports, forums, reviews, podcasts, Reddit threads, and YouTube breakdowns actually consulted. **Never put affiliate tags (`?tag=...`) inside `sources`.**

Optional fields: `updatedDate`, `updateNote`, `featured`, `draft`, `toc` (jump-link TOC entries `{ label, href }` matching H2 `id`s), `howToSteps` (30-day plan steps `{ name, text }` emitted as `HowTo` JSON-LD), `youtubeId`, `youtubeUploadDate`, `youtubeDuration`, `youtubeChapters`, `videoExcerpt`.

---

## 3. Signature Field Playbook Structure & Components (SEO + AEO Standard)

Every new playbook should use our four signature components (all in `src/components/`) plus clean entity-explicit H2s and fragment IDs:

1. **Frontmatter `toc` + `howToSteps` + tight `description` (140–155 chars):** Renders the sticky desktop `On this page` rail (and mobile `Contents` dropdown), emits `HowTo` JSON-LD, and injects `sources` into `BlogPosting.citation` JSON-LD (automatically hiding duplicate `<Sources>` when `<CommunitySources>` is present).
2. **`<StreetVerdict>`** (top of post, right after imports):
   - Realistic earnings range (gross vs. net), startup cost, time to first dollar, income ceiling, *"Best for"* vs *"Skip if"*, `#1 operator rule`, and `sourcesReviewed` summarizing the multi-source evidence base.
3. **Direct answer opener (2–3 sentences):** Plain-English summary of how the hustle pays and what separates top earners from beginners who quit in week 2.
4. **Pay & Economics (`<h2 id="pay">`):** Entity-explicit H2 (e.g., `How much do [Hustle] operators actually make?`) followed by a crisp 1-sentence answer, clean 3-column Markdown comparison table anchored in hard telemetry/benchmarks (Gridwise, BLS, Thumbtack, IRS/CRA, or official fee tables — no `"Source Basis"` column), and a link to our interactive calculator.
5. **`<OperatorTips id="tips" heading="Proven [Hustle] Tips & Tricks From Real Operators">`** (The core meat — **no artificial cap**):
   - Include **as many distinct, genuinely valuable, non-redundant operator tips & tricks as verified research uncovers** (often 10–18+ for mature hustles — never cut good street tactics short to fit an arbitrary 6–8 limit, and never pad with generic fluff).
   - Include `impact` (e.g., `+$4–$8/hr net`, `Protects margin`) and `source` attribution on every tip.
   - When a playbook has **10+ tips**, use the optional `group` property (e.g., `"Pricing & Pay"`, `"Client Acquisition"`, `"Daily Operations"`, `"Scaling"`) so long lists stay effortless to scan while keeping continuous `01`–`NN` numbering.
6. **`<RealityTraps id="traps" heading="[Hustle] Traps Nobody Tells You">`**:
   - Top 4–5+ real complaints, hidden fees, algorithm traps, policy changes, and account-ban triggers surfaced from recent reviews, official docs, and operator threads, each with `fix` and `source` attribution.
7. **30-Day Fast-Start Plan (`<h2 id="30-day-plan">`)** matching `howToSteps`.
8. **`<RecommendedTools id="recommended-gear" heading="Recommended [Hustle] Tools, Gear & Services">`** (Monetization & utility section — 4–7 operator-vetted items):
   - Research the actual gear, software, insurance, and services operators recommend across Reddit, YouTube, and trade forums.
   - Route links through `src/lib/affiliate-placeholders.ts` (using `<AffiliateLink>` automatically — `amazon-ca` with verified search keywords/ASINs for physical gear, and named SaaS/service programs for software/insurance). Always include honest free alternatives when a free tool is genuinely best.
9. **`<Faq id="faq" heading="[Hustle] FAQ">`** (4–6 concise Q&As; first item opens by default for AEO extractability) + **`<CommunitySources id="sources" heading="[Hustle] Multi-Source Field Research">`** below the FAQ (minimum 5 verified items across ≥ 3 distinct `platform` badges).

---

## 4. Trust & Honesty Rules (Non-Negotiable)

- **Byline is "Andrew" only** (`src/lib/site.ts`). Never write the surname "Carrothers" anywhere on the site.
- **No fabricated personal anecdotes:** Never invent `"When I did 500 deliveries..."` stories. Frame insights honestly as **synthesized operator consensus** (*"Across r/doordash_drivers, Gridwise 2026 telemetry, and veteran ride-alongs..."*).
- **Real sources only:** Every URL in `sources` or `<CommunitySources>` must be a real page/thread/video/report you opened and verified. Never invent statistics or guarantee income.
- **Clean affiliate hygiene:** Use `<AffiliateLink>` for affiliate links only; never place raw `?tag=` links inside `sources`.

---

## 5. Pre-Publish Verification

```bash
npm run build
npm run check:links
```
Both commands must exit `0` with zero broken internal links before merging to `main`.
