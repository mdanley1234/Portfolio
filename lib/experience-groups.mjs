const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function isCurrent(value) {
  return /^(present|current)$/i.test(String(value ?? '').trim());
}

function dateValue(value) {
  if (isCurrent(value)) return Infinity;
  const [month, year] = String(value ?? '').trim().split(/\s+/);
  const index = MONTHS.findIndex((name) => name.toLowerCase() === month?.toLowerCase());
  return index >= 0 && /^\d{4}$/.test(year ?? '')
    ? Number(year) * 12 + index
    : -Infinity;
}

export function shortenDate(value) {
  return String(value ?? '').replace(new RegExp(`^(${MONTHS.join('|')})\\b`, 'i'), (month) => month.slice(0, 3));
}

export function dateRange(start, end) {
  const from = shortenDate(start);
  const until = shortenDate(end);
  return from === until ? from : [from, until].filter(Boolean).join(' – ');
}

function compareRoles(a, b) {
  return dateValue(b.end) - dateValue(a.end)
    || dateValue(b.start) - dateValue(a.start)
    || a.slug.localeCompare(b.slug);
}

/** Group separate MDX role records without modifying their factual content. */
export function groupExperiences(experiences) {
  const companies = new Map();
  for (const experience of experiences) {
    const name = experience.company.trim();
    const key = name.toLowerCase().replace(/\s+/g, ' ') || experience.slug;
    if (!companies.has(key)) companies.set(key, { key, company: name, roles: [] });
    companies.get(key).roles.push(experience);
  }

  return [...companies.values()].map((group) => {
    const roles = [...group.roles].sort(compareRoles);
    const starts = roles.filter((role) => dateValue(role.start) > -Infinity);
    const earliest = [...starts].sort((a, b) => dateValue(a.start) - dateValue(b.start))[0];
    const ranks = roles.map((role) => role.rank).filter(Number.isFinite);
    return {
      ...group,
      roles,
      start: earliest?.start ?? roles[0].start,
      end: roles[0].end,
      rank: ranks.length ? Math.min(...ranks) : Infinity,
    };
  }).sort((a, b) => a.rank - b.rank || compareRoles(a.roles[0], b.roles[0]));
}
