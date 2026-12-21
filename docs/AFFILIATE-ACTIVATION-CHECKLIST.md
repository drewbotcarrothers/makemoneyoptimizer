# Affiliate & Email Monetization Activation Sheet (All 20 Live Playbooks)

**Last updated:** December 21, 2026  
**How activation works:** Every `<RecommendedTools>` CTA across all **20 live Global Field Playbooks** routes through [`src/lib/affiliate-placeholders.ts`](../src/lib/affiliate-placeholders.ts). Currently **`amazon-ca`** (`makemoneyoptimizer-20`) is **LIVE** (`approved: true`) across all physical gear links. Whenever you get approved for any program below, paste your tracking URL into `src/lib/affiliate-placeholders.ts` and flip `approved: true` — every playbook updates sitewide on the next build.

---

## Step 0 — Activate Live Email Capture (2 Minutes, Sitewide Across All 53 Pages)

`src/components/Newsletter.astro` is wired and ready to collect subscribers across the homepage, guides hub, and article footers.

1. Create a free account on **Kit (ConvertKit)** (free up to 10,000 subscribers — https://kit.com/) or **Beehiiv** (https://www.beehiiv.com/).
2. Create one inline signup form and copy the `<form action="...">` POST URL.
3. Paste it into [`src/lib/site.ts`](../src/lib/site.ts#L18):
   - `NEWSLETTER_FORM_ACTION = 'https://app.kit.com/forms/<YOUR_FORM_ID>/subscriptions'`
   - `NEWSLETTER_EMAIL_FIELD = 'email_address'` *(for Kit)* or `'email'` *(for Beehiiv / Buttondown / Formspree)*.

---

## Tier 1 — Apply First (Instant Access or Highest Dollar Payouts Across 20 Playbooks)

| Priority | Program Key (`affiliate-placeholders.ts`) | Live Playbook(s) | Verified Dec 2026 Commission | Signup Speed & Official URL |
|---|---|---|---|---|
| 1 | `hospitable` | Airbnb Co-Hosting | **$200 flat per qualified host** (even free-plan referrals; 25% off for readers) | **Instant signup** — https://hospitable.com/affiliates |
| 2 | `everbee` | Etsy Digital Products | **30% recurring for 12 months** (180-day cookie) | **Instant access** — https://www.everbee.io/affiliates |
| 3 | `publisher-rocket` + `atticus` | Amazon KDP Self-Publishing | **50% commission** (~$73–$99 per single sale; Kindlepreneur suite) | Open application — https://kindlepreneur.com/affiliates/ |
| 4 | `notion` | Virtual Assistant | **50% recurring for 12 months** (PartnerStack) | Open application — https://www.notion.com/affiliates |
| 5 | `kit` | Etsy Digital Products, Amazon KDP | **50% for first 12 months** (+10% lifetime recurring after 10 refs) | Open signup — https://kit.com/affiliate |
| 6 | `gusto` | Freelance Bookkeeping | **$200+ per valid business customer** (120-day cookie) | Open application — https://gusto.com/affiliates |
| 7 | `jobber` | House Cleaning, Lawn Care | **$5/signup + up to $300 / 48%** (PartnerStack / CJ) | Open application — https://www.getjobber.com/affiliates/ |
| 8 | `housecall-pro` | Lawn Care, Mobile Car Detailing | **High-value SaaS CPA / partner payout** | Open application — https://www.housecallpro.com/partners/ |
| 9 | `next-insurance` + `insureon` | House Cleaning, Bookkeeping, Airbnb Co-Hosting, Lawn Care, Mobile Car Detailing | **Per-quote / per-policy CPA** across **5 live playbooks** | NEXT: https://www.nextinsurance.com/become-a-next-insurance-affiliate/ · Insureon: Impact |
| 10 | `n8n` | AI & Workflow Automation | **30% recurring cloud commission** | Open application — https://n8n.io/affiliates/ |

---

## Tier 2 — Strong High-Intent Programs (Multi-Playbook Coverage)

| Program Key | Live Playbook(s) | Verified Commission / Notes | Official Signup URL |
|---|---|---|---|
| `vendoo` | Facebook Marketplace Flipping, eBay Reselling | **Recurring / CPA via ShareASale / Awin** | https://www.vendoo.co/affiliate-program-1 |
| `upside` | DoorDash, Uber Eats, Instacart | **Fixed CPA via CJ Affiliate** (3 gig-app playbooks!) | https://www.upside.com/partnerships/affiliate |
| `metricool` | Social Media Management | **Recurring SaaS affiliate commission** | https://metricool.com/affiliates/ |
| `1password` | Virtual Assistant | **CPA / recurring via Impact / CJ** | https://1password.com/affiliate/ |
| `kittl` | Etsy Digital Products | **30% commission** | https://www.kittl.com/partners/affiliates |
| `creative-fabrica` | Etsy Digital Products | **25% on first-year subs & singles** | https://www.creativefabrica.com/affiliates/ |
| `pricelabs` | Airbnb Co-Hosting | **10% on first 12 invoices** (+$10 credit for readers) | https://hello.pricelabs.co/ambassadors/ |
| `callrail` | Local SEO & GBP | **Partner affiliate CPA / recurring** | https://www.callrail.com/partners/affiliates |
| `xero` + `quickbooks` | Freelance Bookkeeping | **Per paid subscriber / Intuit referral bounty** | Xero: https://www.xero.com/affiliate-program/ · QB: https://quickbooks.intuit.com/partners/referrals/ |
| `insense` | UGC Creator | **Per new brand/agency client** | https://insense.pro/affiliates |
| `erank` | Etsy Digital Products | **CPA via FlexOffers** | https://help.erank.com/faq/does-erank-have-an-affiliate-program/ |
| `make` | AI & Workflow Automation | **PartnerStack recurring** | https://www.make.com/en/partners |
| `hostinger` | Local SEO & AI Automation | **High-converting hosting CPA** | https://www.hostinger.com/affiliates |

---

## Quick Global Revenue Lift & Watchlist

- **Amazon.com (US) + OneLink:** Your `amazon-ca` store ID (`makemoneyoptimizer-20`) is live across physical gear in DoorDash, Uber Eats, Instacart, eBay Reselling, House Cleaning, Dog Walking, Lawn Care, Mobile Car Detailing, Facebook Marketplace, UGC Creator, Amazon Influencer, Social Media Management, and Airbnb Co-Hosting (**13 live playbooks**). Signing up for **Amazon.com (US) Associates** and connecting **Amazon OneLink** captures US physical-gear commissions immediately.
- **Paused — `brightlocal`:** Closed its Awin affiliate program on Nov 28, 2026 ahead of an early-2027 relaunch (`help.brightlocal.com`). Keep `approved: false` until relaunched.
