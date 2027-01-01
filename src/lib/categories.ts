/**
 * Browsable global side-hustle categories. Each article belongs to one `category` (see src/content.config.ts).
 * Aligned to the 126-hustle roadmap in content-planning/global-126-side-hustles.csv.
 */
export const CATEGORY_SLUGS = [
  'gig-apps',
  'local-services',
  'freelancing',
  'reselling-ecommerce',
  'digital-products',
  'content-creators',
  'marketing-sales',
  'tech-ai',
  'asset-rentals',
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export interface Category {
  slug: CategorySlug;
  name: string;
  emoji: string;
  /** Short description for cards, chips, and meta descriptions. */
  description: string;
  /** Intro paragraph shown at the top of the category page. */
  intro: string;
  /** Featured slugs for the "Start here in this category" list (must exist in this category). */
  popular: string[];
}

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'gig-apps',
    name: 'Gig & Delivery Apps',
    emoji: '🚗',
    description:
      'DoorDash, Uber Eats, Instacart, rideshare, Amazon Flex, Spark, TaskRabbit, and Rover playbooks built from real driver & gig-worker consensus.',
    intro:
      'Gig and delivery apps are the fastest way to turn spare hours into cash — because demand already lives on the app. The catch is that screen pay rarely equals real take-home pay. These field playbooks synthesize the exact offer filters, peak-hour schedules, multi-apping rules, and traps active drivers report across Reddit, YouTube, and gig telemetry.',
    popular: [
      'doordash-side-hustle',
      'uber-eats-side-hustle',
      'instacart-shopper-side-hustle',
      'shipt-shopper-side-hustle',
      'on-demand-shift-apps-side-hustle',
      'rideshare-driving-side-hustle',
      'amazon-flex-side-hustle',
      'spark-driver-side-hustle',
      'taskrabbit-side-hustle',
      'rover-pet-sitting-side-hustle',
      'medical-courier-side-hustle',
      'focus-groups-mystery-shopping-side-hustle',
      'online-surveys-gpt-apps-side-hustle',
      'uber-eats-vs-doordash-vs-skip-canada',
    ],
  },
  {
    slug: 'local-services',
    name: 'Local & Home Services',
    emoji: '🏡',
    description:
      'House cleaning, dog walking, lawn care, snow removal, handyman, junk removal, car detailing, pressure washing, house painting, mobile mechanic, and home bakery.',
    intro:
      'Local services consistently deliver the highest real hourly pay for solo side hustlers ($35–$100+/hr) with low startup overhead and recurring clients. These playbooks distill proven pricing formulas, first-client scripts, and retention habits straight from experienced local operators.',
    popular: [
      'house-cleaning-side-hustle',
      'airbnb-turnover-cleaning-side-hustle',
      'handyman-side-hustle',
      'junk-removal-side-hustle',
      'pressure-washing-side-hustle',
      'window-cleaning-side-hustle',
      'notary-loan-signing-side-hustle',
      'car-detailing-side-hustle',
      'house-painting-side-hustle',
      'mobile-mechanic-side-hustle',
      'real-estate-drone-photography-side-hustle',
      'snow-removal-side-hustle',
      'home-bakery-cottage-food-side-hustle',
      'lawn-care-side-hustle',
      'pet-waste-removal-side-hustle',
      'dog-walking-side-hustle',
      'snow-removal-side-hustle-canada',
      'best-winter-side-hustles-canada',
    ],
  },
  {
    slug: 'freelancing',
    name: 'Online Freelancing',
    emoji: '💻',
    description:
      'Freelance writing, virtual assistance, bookkeeping, online tutoring, video editing, graphic design, copywriting, web design, fitness coaching, and remote support.',
    intro:
      'Online freelancing turns a marketable skill into remote, location-independent income with near-zero startup cost. Our playbooks cut past generic portfolio advice to show how active freelancers actually land recurring retainers, avoid race-to-the-bottom marketplaces, and price profitably.',
    popular: [
      'freelance-bookkeeping-side-hustle',
      'virtual-assistant-side-hustle',
      'freelance-writing-side-hustle',
      'copywriting-side-hustle',
      'web-design-side-hustle',
      'graphic-design-side-hustle',
      'personal-training-fitness-coaching-side-hustle',
      'remote-data-entry-support-side-hustle',
      'online-tutoring-side-hustle',
      'video-editing-side-hustle',
    ],
  },
  {
    slug: 'reselling-ecommerce',
    name: 'Reselling & Ecommerce',
    emoji: '📦',
    description:
      'Facebook Marketplace flipping, eBay reselling, couch & furniture flipping, clothing resale, Amazon FBA, print-on-demand, Etsy handmade/3D printing, Whatnot, and dropshipping.',
    intro:
      'Reselling turns underpriced local goods, thrift finds, and niche products into fast cash flow. These playbooks consolidate real reseller wisdom on fast-selling categories, sourcing alerts, photo & listing hacks, and the platform ban or return traps to avoid.',
    popular: [
      'facebook-marketplace-flipping',
      'ebay-reselling-side-hustle',
      'furniture-flipping-side-hustle',
      'clothing-resale-side-hustle',
      'amazon-fba-side-hustle',
      'print-on-demand-side-hustle',
      'etsy-handmade-side-hustle',
      'whatnot-live-selling-side-hustle',
      'dropshipping-side-hustle',
      'used-car-flipping-side-hustle',
    ],
  },
  {
    slug: 'digital-products',
    name: 'Digital Products',
    emoji: '📄',
    description:
      'Etsy digital printables, Notion templates, spreadsheet toolkits, Amazon KDP, mini-courses, Canva kits, and craft patterns you build once.',
    intro:
      'Digital products trade upfront creation and niche research for high margins and zero shipping. Because generic templates are now flooded, our playbooks focus on what active sellers report actually converts: boring utility niches, high-AOV bundles, and organic traffic loops.',
    popular: [
      'etsy-digital-products',
      'amazon-kdp-side-hustle',
      'notion-templates-side-hustle',
      'spreadsheet-templates-side-hustle',
      'online-courses-side-hustle',
    ],
  },
  {
    slug: 'content-creators',
    name: 'Content Creators',
    emoji: '🎬',
    description:
      'UGC for brands, YouTube channels, faceless YouTube, Amazon Influencer videos, TikTok Shop affiliate, newsletters, and SEO blogging.',
    intro:
      'Creator side hustles take longer to build than gig or service work, but carry the highest long-term upside. These playbooks synthesize what active creators say actually drives views, brand deals, and affiliate revenue without buying overpriced guru courses.',
    popular: [
      'ugc-creator-side-hustle',
      'youtube-side-hustle',
      'faceless-youtube-side-hustle',
      'newsletter-side-hustle',
      'amazon-influencer-side-hustle',
      'tiktok-shop-affiliate-side-hustle',
      'seo-blogging-side-hustle-canada',
    ],
  },
  {
    slug: 'marketing-sales',
    name: 'Marketing & Sales',
    emoji: '📈',
    description:
      'Social media management, local SEO, Google Business Profile optimization, paid ads, email retention retainers, affiliate marketing, and remote sales.',
    intro:
      'Small businesses gladly pay monthly retainers to anyone who reliably brings them leads or customers. These playbooks break down real client-acquisition angles, service deliverables, pricing tiers, and churn traps shared by solo marketers.',
    popular: [
      'local-seo-side-hustle',
      'paid-ads-manager-side-hustle',
      'email-marketing-side-hustle',
      'affiliate-marketing-side-hustle',
      'social-media-manager-side-hustle',
    ],
  },
  {
    slug: 'tech-ai',
    name: 'Tech & AI',
    emoji: '⚡',
    description:
      'AI workflow automation (Zapier, Make, n8n), AI data annotation, paid research studies (Prolific, UserTesting), website care plans, micro-SaaS, and 3D printing.',
    intro:
      'Turn technical workflows, AI training platforms, and small software tools into flexible remote side income. Our playbooks separate real paid platforms and automation retainers from overhyped AI "passive income" schemes.',
    popular: [
      'ai-automation-side-hustle',
      'ai-consulting-vibe-coding-side-hustle',
      'micro-saas-side-hustle',
      'ai-data-annotation-side-hustle',
      'paid-research-studies-side-hustle',
    ],
  },
  {
    slug: 'asset-rentals',
    name: 'Asset Rentals',
    emoji: '🔑',
    description:
      'Airbnb co-hosting, Turo car sharing, spare room/parking/storage rentals (Neighbor), camera & party equipment rentals, and vending machines.',
    intro:
      'Put underused space, vehicles, or gear to work — or manage other owners’ assets for a revenue share. These playbooks break down true depreciation, insurance gaps, occupancy math, and the operator habits that protect your ROI.',
    popular: [
      'airbnb-cohosting-side-hustle',
      'turo-host-side-hustle',
      'rent-out-space-side-hustle',
      'event-photo-booth-dumpster-rentals-side-hustle',
    ],
  },
];

export const CATEGORY_BASE = '/side-hustles/category';
export const CATEGORIES_INDEX = '/side-hustles/categories/';

const bySlug = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category {
  const c = bySlug.get(slug as CategorySlug);
  if (!c) throw new Error(`Unknown category: ${slug}`);
  return c;
}

export function categoryHref(slug: string): string {
  return `${CATEGORY_BASE}/${slug}/`;
}

/** Count posts per category (all categories present, zero if empty). */
export function categoryCounts<T extends { data: { category: string } }>(articles: T[]) {
  return CATEGORIES.map((c) => ({
    ...c,
    count: articles.filter((a) => a.data.category === c.slug).length,
  }));
}

export interface Crumb {
  name: string;
  href: string;
}

/** schema.org BreadcrumbList for a trail of site-relative crumbs. */
export function breadcrumbJsonLd(crumbs: Crumb[], siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${siteUrl}${c.href}`,
    })),
  };
}
