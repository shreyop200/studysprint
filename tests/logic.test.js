import test from 'node:test';
import assert from 'node:assert/strict';

import { config } from '../src/config.js';
import { addDays, daysBetween, isValidISO, formatHours } from '../src/dates.js';
import { validateEntry, validateGoal } from '../src/validation.js';
import { weakestSubject, weeklyProgress, minutesInLastDays } from '../src/stats.js';
import { buildAlerts } from '../src/alerts.js';
import { applyFilters, sortNewestFirst } from '../src/filters.js';

const today = '2026-12-19';
const entry = (ago, subject, minutes, confidence) => ({
  id: `${ago}-${subject}`,
  date: addDays(today, -ago),
  subject,
  minutes,
  confidence,
});

test('dates', () => {
  assert.equal(isValidISO('2026-02-30'), false);
  assert.equal(isValidISO('2026-12-19'), true);
  assert.equal(daysBetween('2026-12-16', today), 3);
  assert.equal(addDays(today, -6), '2026-12-13');
  assert.equal(formatHours(450), '7.5 hours');
  assert.equal(formatHours(420), '7 hours');
});

test('entry validation rejects bad input', () => {
  const ctx = { today, config };
  const ok = { date: today, subject: 'Maths', minutes: '45', confidence: '3' };
  assert.equal(validateEntry(ok, ctx).ok, true);
  assert.ok(validateEntry({ ...ok, subject: '  ' }, ctx).errors.subject);
  assert.ok(validateEntry({ ...ok, minutes: '-5' }, ctx).errors.minutes);
  assert.ok(validateEntry({ ...ok, minutes: '0' }, ctx).errors.minutes);
  assert.ok(validateEntry({ ...ok, minutes: '' }, ctx).errors.minutes);
  assert.ok(validateEntry({ ...ok, minutes: '2.5' }, ctx).errors.minutes);
  assert.ok(validateEntry({ ...ok, confidence: '6' }, ctx).errors.confidence);
  assert.ok(validateEntry({ ...ok, confidence: '' }, ctx).errors.confidence);
  assert.ok(validateEntry({ ...ok, date: '' }, ctx).errors.date);
  assert.ok(validateEntry({ ...ok, date: '2026-02-30' }, ctx).errors.date);
  assert.ok(validateEntry({ ...ok, date: '2027-01-01' }, ctx).errors.date);
  assert.equal(validateGoal('-1', config).ok, false);
  assert.equal(validateGoal('12', config).value, 12);
});

test('week window is today plus the six days before', () => {
  const entries = [entry(0, 'A', 10, 3), entry(6, 'A', 20, 3), entry(7, 'A', 40, 3)];
  assert.equal(minutesInLastDays(entries, 7, today), 30);
});

test('weakest subject by average confidence', () => {
  const entries = [entry(0, 'Maths', 30, 5), entry(1, 'Science', 30, 1), entry(2, 'Science', 30, 3)];
  assert.equal(weakestSubject(entries, 'average').subject, 'Science');
  assert.equal(weakestSubject([], 'average'), null);
});

test('inactivity alert appears, then disappears after a fresh session', () => {
  const stale = [entry(4, 'Science', 30, 3), entry(0, 'Maths', 30, 3)];
  let alerts = buildAlerts(stale, 10, today, config).map((a) => a.text);
  assert.ok(alerts.includes("You haven't studied Science for 4 days. Time to revise it!"));

  const fresh = [...stale, entry(0, 'Science', 20, 4)];
  alerts = buildAlerts(fresh, 10, today, config).map((a) => a.text);
  assert.ok(!alerts.some((t) => t.includes('Science for')));
});

test('shortfall alert uses the current week total', () => {
  const entries = [entry(0, 'Maths', 180, 4)]; // 3 hours of a 10 hour goal
  const alerts = buildAlerts(entries, 10, today, config).map((a) => a.text);
  assert.ok(alerts.includes("You're 7 hours short of this week's target."));
  assert.equal(weeklyProgress(entries, 10, today).percent, 30);
});

test('filters and ordering', () => {
  const entries = [entry(5, 'Maths', 30, 3), entry(1, 'Science', 30, 3), entry(0, 'Maths', 30, 3)];
  assert.equal(applyFilters(entries, { subject: 'Maths', from: '', to: '', query: '' }).length, 2);
  assert.equal(applyFilters(entries, { subject: '', from: addDays(today, -2), to: today, query: '' }).length, 2);
  assert.equal(applyFilters(entries, { subject: '', from: '', to: '', query: 'sci' }).length, 1);
  assert.equal(sortNewestFirst(entries)[0].date, today);
});

test('streak, previous window and daily series', async () => {
  const { currentStreak, minutesInPreviousWindow, dailyMinutes } = await import('../src/stats.js');
  const run = [entry(0, 'A', 10, 3), entry(1, 'A', 10, 3), entry(2, 'B', 10, 3), entry(4, 'B', 10, 3)];
  assert.equal(currentStreak(run, today), 3);
  assert.equal(currentStreak([entry(1, 'A', 10, 3)], today), 1); // yesterday keeps it alive
  assert.equal(currentStreak([entry(2, 'A', 10, 3)], today), 0);
  assert.equal(minutesInPreviousWindow([entry(7, 'A', 30, 3), entry(13, 'A', 20, 3), entry(14, 'A', 99, 3)], 7, today), 50);
  const series = dailyMinutes(run, 14, today);
  assert.equal(series.length, 14);
  assert.equal(series.at(-1).date, today);
  assert.equal(series.at(-1).minutes, 10);
});

test('coach points at the idle subject first', async () => {
  const { coachAdvice } = await import('../src/coach.js');
  const entries = [entry(5, 'Science', 30, 4), entry(0, 'Maths', 30, 4)];
  const advice = coachAdvice(entries, 10, today, config);
  assert.equal(advice.focus, 'Science');
  assert.equal(coachAdvice([], 10, today, config).focus, null);
});
