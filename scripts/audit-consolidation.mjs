#!/usr/bin/env node
/**
 * Data-driven content pruning & consolidation planner for Make Money Optimizer.
 *
 * Usage:
 *   node scripts/audit-consolidation.mjs
 *   node scripts/audit-consolidation.mjs --gsc path/to/Pages.csv
 *
 * Identifies:
 *  1. Split-cluster sub-pages (-startup-costs, -pricing, -first-client/sale/week, -mistakes)
 *     that can be folded into their parent -side-hustle-canada pillar via 301 redirect.
 *  2. Programmatic city & province rule pages that risk doorway-page dilution unless backed
 *     by Search Console clicks/impressions.
 *
 * If a Google Search Console Pages CSV is provided, any URL with clicks > 0 or impressions >= 25
 * is automatically marked KEEP so you never redirect a page Google already rewards.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ARTICLES_DIR = new URL('../src/content/articles/', import.meta.url).pathname;

function parseArgs(argv) {
  const idx = argv.indexOf('--gsc');
  return { gscPath: idx >= 0 ? argv[idx + 1] : null };
}

function parseGscCsv(filePath) {
  const map = new Map();
  if (!filePath || !existsSync(filePath)) return map;
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/).filter(Boolean);
  for (let i = 1; i < lines.length; i++) {
    // Handles standard GSC Pages.csv: Top pages,Clicks,Impressions,CTR,Position
    const cols = lines[i].split(',');
    if (cols.length < 3) continue;
    const rawUrl = cols[0].replace(/^"|"$/g, '').trim();
    const clicks = Number(cols[1]) || 0;
    const impressions = Number(cols[2]) || 0;
    const m = rawUrl.match(/\/side-hustles\/([^/?#]+)\/?$/);
    if (m) map.set(m[1], { clicks, impressions });
  }
  return map;
}

const { gscPath } = parseArgs(process.argv.slice(2));
const gsc = parseGscCsv(gscPath);

const files = readdirSync(ARTICLES_DIR).filter((f) => /\.mdx?$/.test(f)).sort();
const slugs = new Set(files.map((f) => f.replace(/\.mdx?$/, '')));

const SUB_SUFFIXES = [
  '-startup-costs-canada',
  '-pricing-canada',
  '-first-client-canada',
  '-first-clients-canada',
  '-first-sale-canada',
  '-first-week-canada',
  '-mistakes-canada',
];

const CITY_RE = /^best-side-hustles-(toronto|vancouver|calgary|edmonton|montreal|ottawa|winnipeg|halifax|hamilton|victoria)-canada$/;
const PROV_RE = /^side-hustle-rules-(ontario|british-columbia|alberta|quebec|manitoba|saskatchewan|nova-scotia|new-brunswick|newfoundland|prince-edward-island)-canada$/;

const candidates = [];
const protectedByGsc = [];

for (const slug of slugs) {
  const stats = gsc.get(slug);
  const keepFromGsc = stats && (stats.clicks > 0 || stats.impressions >= 25);

  let target = null;
  let reason = null;

  for (const suf of SUB_SUFFIXES) {
    if (slug.endsWith(suf)) {
      const base = slug.slice(0, -suf.length);
      const pillar = `${base}-side-hustle-canada`;
      if (slugs.has(pillar)) {
        target = pillar;
        reason = `split-cluster (${suf.slice(1, -7)})`;
      }
      break;
    }
  }

  if (!target && CITY_RE.test(slug) && slugs.has('best-side-hustles-canada')) {
    target = 'best-side-hustles-canada';
    reason = 'city-programmatic';
  }
  if (!target && PROV_RE.test(slug) && slugs.has('side-hustle-taxes-canada')) {
    target = 'side-hustle-taxes-canada';
    reason = 'province-programmatic';
  }

  if (target) {
    if (keepFromGsc) {
      protectedByGsc.push({ slug, target, reason, ...stats });
    } else {
      candidates.push({ slug, target, reason });
    }
  }
}

console.log(`=== Make Money Optimizer Consolidation Audit ===`);
console.log(`Total published MDX articles: ${slugs.size}`);
console.log(`GSC CSV loaded: ${gscPath ? `${gscPath} (${gsc.size} article URLs matched)` : 'none (pass --gsc Pages.csv to protect active URLs)'}`);
console.log(`Consolidation candidates (safe to fold -> 301 redirect): ${candidates.length}`);
console.log(`Protected by GSC traffic (>=1 click or >=25 impressions): ${protectedByGsc.length}`);
console.log(`Projected leaner library size after consolidation: ${slugs.size - candidates.length} flagship articles\n`);

const byReason = candidates.reduce((acc, c) => {
  acc[c.reason] = (acc[c.reason] || 0) + 1;
  return acc;
}, {});
console.log('Breakdown by type:', byReason);

console.log('\nSample Apache .htaccess 301 rules (first 20):');
for (const c of candidates.slice(0, 20)) {
  console.log(`RewriteRule ^side-hustles/${c.slug}/?$ /side-hustles/${c.target}/ [R=301,L]`);
}
if (candidates.length > 20) {
  console.log(`... and ${candidates.length - 20} more. Pipe output or inspect full list when ready to apply.`);
}
