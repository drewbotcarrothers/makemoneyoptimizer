export const SITE = {
  name: 'Make Money Optimizer',
  shortName: 'MMO',
  domain: 'makemoneyoptimizer.com',
  url: 'https://makemoneyoptimizer.com',
  locale: 'en-CA',
  description:
    'How-to guides for Canadian side hustles: need-to-know details, best practices, and tips for specific apps and local services. Take-home pay and tax notes are secondary. No fake earnings, no guarantees.',
  tagline: 'How to start side hustles in Canada',
  email: 'contact@makemoneyoptimizer.com',
  twitter: '@makemoneyopt',
} as const;

/** When false, AdSlot renders nothing (no placeholder boxes or reserved space). Flip to true to restore placements. */
export const ADS_ENABLED = false;

/** Paste a live Kit, Beehiiv, or Buttondown form POST URL here to activate inline email signup across the site. */
export const NEWSLETTER_FORM_ACTION = '';

/** Paste a live Formspree / Tally endpoint here to activate the contact form on /contact/. */
export const CONTACT_FORM_ACTION = '';

export const AUTHOR = {
  name: 'Andrew',
  path: '/about/andrew/',
  jobTitle: 'Personal finance expert',
  bio: 'Andrew is a personal finance expert, DIY investor and life optimizer based in Toronto, Canada. With over 19 years of corporate experience at a leading Canadian company, Andrew combines deep industry knowledge with a passion for technology to help others navigate personal finance, including side hustles, and streamline their daily lives.',
  shortBio:
    'Andrew is a personal finance expert, DIY investor, and life optimizer based in Toronto, Canada. With over 19 years of corporate experience at a leading Canadian company, he writes practical side-hustle guides that combine personal-finance context with a focus on technology and everyday decisions.',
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
  { href: '/', label: 'Home' },
  { href: '/start-here/', label: 'Start here' },
  { href: '/side-hustles/', label: 'Side Hustles' },
  { href: '/side-hustles/categories/', label: 'Categories' },
  { href: '/tools/', label: 'Tools' },
  { href: '/guides/', label: 'Guides' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
] as const;
