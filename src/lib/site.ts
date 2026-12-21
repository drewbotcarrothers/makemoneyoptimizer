export const SITE = {
  name: 'Make Money Optimizer',
  shortName: 'MMO',
  domain: 'makemoneyoptimizer.com',
  url: 'https://makemoneyoptimizer.com',
  locale: 'en',
  description:
    'Street-tested side hustle playbooks distilled from Reddit threads, YouTube breakdowns, and real operator consensus — what to start, what actually pays, and the tips that work.',
  tagline: 'Street-tested side hustle playbooks',
  email: 'contact@makemoneyoptimizer.com',
  twitter: '@makemoneyopt',
} as const;

/** When false, AdSlot renders nothing (no placeholder boxes or reserved space). Flip to true to restore placements. */
export const ADS_ENABLED = false;

/** Paste a live Kit (ConvertKit), Beehiiv, or Buttondown form POST URL here to activate inline email signup across the site. */
export const NEWSLETTER_FORM_ACTION = '';

/** Input field name expected by your email provider: 'email_address' for Kit (ConvertKit), 'email' for Beehiiv/Buttondown/Formspree. */
export const NEWSLETTER_EMAIL_FIELD = 'email_address';

/** Paste a live Formspree / Tally endpoint here to activate the contact form on /contact/. */
export const CONTACT_FORM_ACTION = '';

export const AUTHOR = {
  name: 'Andrew',
  path: '/about/andrew/',
  jobTitle: 'Founder & Researcher',
  bio: 'Andrew is a personal finance researcher, DIY investor, and builder based in Toronto. With over 19 years of corporate experience, he runs Make Money Optimizer to distill scattered practitioner advice from Reddit, YouTube, and official platform docs into clear, hype-free side-hustle playbooks and interactive pay calculators.',
  shortBio:
    'Andrew runs Make Money Optimizer, synthesizing real operator tips, traps, and pay math from Reddit, YouTube, and official platform pages into practical side-hustle playbooks.',
  sisterSites: [
    { name: 'Saving Optimizer', href: 'https://savingoptimizer.com/' },
    { name: 'Canadian Credit Card Finder', href: 'https://canadiancreditcardfinder.com/' },
    { name: 'Latest Mortgage Rates', href: 'https://latestmortgagerates.ca/' },
    { name: 'Canadian Data Insights', href: 'https://canadiandatainsights.com/' },
    { name: 'Canadian Optimizer', href: 'https://canadianoptimizer.com/' },
  ],
  youtube: {
    name: 'Make Money Optimizer on YouTube',
    href: 'https://www.youtube.com/@MakeMoneyOptimizer',
  },
} as const;

export const authorUrl = `${SITE.url}${AUTHOR.path}`;

export const authorSameAs = [
  ...AUTHOR.sisterSites.map((site) => site.href),
  AUTHOR.youtube.href,
];

export const NAV = [
  { href: '/side-hustles/', label: 'Playbooks' },
  { href: '/side-hustles/categories/', label: 'Categories' },
  { href: '/tools/', label: 'Tools' },
  { href: '/about/', label: 'About' },
] as const;
