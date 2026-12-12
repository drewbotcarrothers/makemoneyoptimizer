/**
 * Lightweight guide series grouping for related multi-part playbooks and comparisons.
 * In the Global Field Playbook model, most hustles live in a single definitive playbook URL;
 * series grouping is used only when a genuine comparison or seasonal companion exists.
 */

export type SeriesRole = 'start' | 'guide' | 'compare' | 'seasonal';

export const ROLE_LABELS: Record<SeriesRole, string> = {
  start: 'Playbook',
  guide: 'Deep dive',
  compare: 'Comparison',
  seasonal: 'Seasonal',
};

const ROLE_ORDER: SeriesRole[] = ['start', 'compare', 'guide', 'seasonal'];

export const SERIES_NAMES: Record<string, string> = {
  'food-delivery': 'Food delivery apps',
  'winter-hustles': 'Winter side hustles',
};

export const EXTRA_MEMBERS: Record<string, { series: string; role: SeriesRole }[]> = {
  'doordash-side-hustle': [{ series: 'food-delivery', role: 'start' }],
  'uber-eats-vs-doordash-vs-skip-canada': [{ series: 'food-delivery', role: 'compare' }],
  'snow-removal-side-hustle-canada': [{ series: 'winter-hustles', role: 'start' }],
  'best-winter-side-hustles-canada': [{ series: 'winter-hustles', role: 'seasonal' }],
};

export interface SeriesMembership {
  series: string;
  role: SeriesRole;
}

export function seriesFor(slug: string, _category?: string): SeriesMembership[] {
  return EXTRA_MEMBERS[slug] ?? [];
}

export interface SeriesItem {
  slug: string;
  title: string;
  role: SeriesRole;
}

export interface SeriesGroup {
  series: string;
  name: string;
  items: SeriesItem[];
}

export function seriesGroupsFor<T extends { slug: string; data: { title: string; category: string } }>(
  all: T[],
  slug: string,
  category?: string,
): SeriesGroup[] {
  const memberships = seriesFor(slug, category);
  if (memberships.length === 0) return [];

  const groups: SeriesGroup[] = [];
  for (const m of memberships) {
    const name = SERIES_NAMES[m.series];
    if (!name) continue;
    const items: SeriesItem[] = [];
    for (const a of all) {
      const mem = seriesFor(a.slug, a.data.category).find((x) => x.series === m.series);
      if (mem) items.push({ slug: a.slug, title: a.data.title, role: mem.role });
    }
    if (items.length < 2) continue;
    items.sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.title.localeCompare(b.title));
    groups.push({ series: m.series, name, items });
  }
  return groups;
}
