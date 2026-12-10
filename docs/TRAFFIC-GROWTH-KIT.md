# Traffic Growth & Distribution Kit (2027)

Actionable outreach templates, embed pitches, Digital PR angles, and YouTube packaging rules to turn `makemoneyoptimizer.com`'s interactive Canadian tools into high-authority backlinks, branded search, and email subscribers.

---

## 1. Free Embeddable Calculator Outreach (Target: 50 Canadian Personal Finance Blogs & Newsletters)

All four interactive calculators support clean `?embed=1` iframes (zero cookies, browser-only math, CRA-sourced):

- Side Hustle Income & Tax Calculator: `https://makemoneyoptimizer.com/tools/side-hustle-income-calculator/`
- Gig Driver Real Hourly Wage Calculator: `https://makemoneyoptimizer.com/tools/gig-driver-wage-calculator/`
- CRA $30,000 GST/HST Rolling 4-Quarter Threshold Calculator: `https://makemoneyoptimizer.com/tools/gst-hst-threshold-calculator/`
- Canadian Freelance Hourly Rate Calculator: `https://makemoneyoptimizer.com/tools/freelance-rate-calculator/`

### Outreach Email Template (Short, Non-Spammy)

> **Subject:** Free embeddable 2026/2027 Canadian side-hustle tax calculator for your [Article Topic] post
>
> Hi [Name],
>
> I read your guide on [specific Canadian article title, e.g., DoorDash taxes / freelancing in Canada] and noticed you break down CPP and provincial tax set-asides by hand.
>
> I built a free, zero-tracking, browser-based Canadian calculator that covers all 13 provinces/territories, both CPP/QPP shares, CRA mileage (73¢/67¢), and the $30,000 GST/HST small-supplier check:
> https://makemoneyoptimizer.com/tools/side-hustle-income-calculator/
>
> If it helps your readers, you are welcome to embed it directly in your post — there is a copy-paste iframe snippet at the bottom of the page, and nothing users type is ever sent to a server.
>
> Either way, appreciate the solid Canadian breakdown.
>
> Best,  
> Andrew  
> Make Money Optimizer

---

## 2. Q1 2027 Digital PR Angles (CBC, MoneySense, Financial Post, BlogTO, Narcity, Daily Hive)

Pitch original, verifiable math built from our tools + official provincial data:

1. **January 2027 (Gig Floor Reality Check):** *"What DoorDash & Uber Eats Actually Pay Per Hour in Ontario and B.C. After the Minimum Wage Floors, Gas, and 2027 CRA Taxes"* — show exact net hourly Take-Home Tickets across Toronto, Vancouver, Calgary, Montreal, and Halifax.
2. **February–March 2027 (Tax Season Alert):** *"The $30,000 CRA Side-Hustle Trap: Why Rolling 4-Quarter Revenue Catches Canadian Freelancers and Etsy Sellers Off Guard"* — link directly to `/tools/gst-hst-threshold-calculator/` and `/free-side-hustle-tax-checklist/`.
3. **March–April 2027 (CRA Platform Slips / T4A & DAC7):** *"DoorDash, Uber, Etsy, and Airbnb Report Your Canadian Earnings to the CRA — Here Is What You Actually Owe After Deductions."*

---

## 3. YouTube & Short-Form Video Packaging Playbook

Shift from 1:1 blog summaries to **1 high-retention weekly video + 3 vertical clips (Shorts / Reels / TikTok)**:

- **Visual signature:** Show the **Take-Home Ticket** receipt on screen — start with gross screen pay (`$25/hr`), then visibly cross off app fees, fuel/wear, federal + provincial tax, and both shares of CPP until the real net CAD/hr lands.
- **Title formula (Curiosity + Concrete Canadian Stakes):**
  - *"I Did the Real Math on DoorDash in Ontario After the $17.95 Law"*
  - *"Why Charging $35/Hr Freelancing in Canada Leaves You Making Less Than Minimum Wage"*
  - *"The $30,000 CRA Rule That Surprises Every Canadian Side Hustler"*
- **Conversion CTA:** Always direct viewers to a specific free tool URL (e.g., *"Run your own province's numbers free at makemoneyoptimizer.com/tools/"*).

---

## 4. Activating Live Email Capture & Contact Form (1-Line Config)

In [`src/lib/site.ts`](../src/lib/site.ts):

1. Set `NEWSLETTER_FORM_ACTION` to your live **Kit (ConvertKit)**, **Beehiiv**, or **Buttondown** form POST URL — `Newsletter.astro` automatically activates the live email input across the entire site.
2. Set `CONTACT_FORM_ACTION` to your live **Formspree** or **Tally** endpoint — `contact.astro` automatically renders the hosted contact form.

---

## 5. Safe Content Consolidation Workflow (Run After Exporting GSC `Pages.csv`)

1. Export the last 90 days of `Pages.csv` from Google Search Console (`Performance → Pages → Export`).
2. Run:
   ```bash
   node scripts/audit-consolidation.mjs --gsc path/to/Pages.csv
   ```
3. Review the zero-impression split-cluster candidates (`-startup-costs`, `-pricing`, `-first-client`, thin city pages), merge any unique tables/numbers into the parent `-side-hustle-canada` pillar, add the generated `RewriteRule ... [R=301,L]` lines to `public/.htaccess`, and verify with `npm run build && npm run check:links`.
