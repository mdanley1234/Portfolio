import test from 'node:test';
import assert from 'node:assert/strict';
import { dateRange, groupExperiences } from './experience-groups.mjs';

const role = (slug, company, start, end, extra = {}) => ({ slug, company, start, end, ...extra });

test('groups promotions under one company, latest role first, preserving source records', () => {
  const junior = role('junior', 'Example Lab', 'August 2024', 'May 2025');
  const lead = role('lead', ' example  lab ', 'June 2025', 'Present');
  const input = [junior, lead];
  const [company] = groupExperiences(input);
  assert.equal(groupExperiences(input).length, 1);
  assert.deepEqual(company.roles, [lead, junior]);
  assert.equal(company.start, 'August 2024');
  assert.equal(company.end, 'Present');
  assert.deepEqual(input, [junior, lead]);
});

test('keeps different companies separate and sorts current, recent, then older work', () => {
  const groups = groupExperiences([
    role('old', 'Old', 'August 2021', 'May 2025'),
    role('recent', 'Recent', 'May 2026', 'August 2026'),
    role('now', 'Now', 'August 2025', 'Present'),
    role('newer-now', 'Newer Now', 'January 2026', 'Current'),
  ]);
  assert.deepEqual(groups.map((g) => g.company), ['Newer Now', 'Now', 'Recent', 'Old']);
});

test('an explicit company rank does not change chronological promotion order', () => {
  const groups = groupExperiences([
    role('current', 'Other', 'January 2026', 'Present'),
    role('earlier', 'Ranked', 'January 2024', 'May 2024', { rank: 1 }),
    role('later', 'Ranked', 'June 2024', 'December 2024'),
  ]);
  assert.equal(groups[0].company, 'Ranked');
  assert.deepEqual(groups[0].roles.map((r) => r.slug), ['later', 'earlier']);
});

test('handles empty lists, missing dates, and matching start/end labels', () => {
  assert.deepEqual(groupExperiences([]), []);
  assert.equal(groupExperiences([role('undated', 'Undated', '', '')])[0].start, '');
  assert.equal(dateRange('January 2026', 'Present'), 'Jan 2026 – Present');
  assert.equal(dateRange('', 'May 2026'), 'May 2026');
  assert.equal(dateRange('Fall 2026', 'Fall 2026'), 'Fall 2026');
});
