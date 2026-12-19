import { addDays, daysBetween, inLastDays } from './dates.js';

export function minutesInLastDays(entries, days, today) {
  return entries
    .filter((e) => inLastDays(e.date, days, today))
    .reduce((sum, e) => sum + e.minutes, 0);
}

export function daysStudied(entries, days, today) {
  const seen = new Set();
  for (const e of entries) if (inLastDays(e.date, days, today)) seen.add(e.date);
  return seen.size;
}

// days = null means all time
export function minutesBySubject(entries, { days = null, today } = {}) {
  const totals = new Map();
  for (const e of entries) {
    if (days !== null && !inLastDays(e.date, days, today)) continue;
    totals.set(e.subject, (totals.get(e.subject) ?? 0) + e.minutes);
  }
  return [...totals]
    .map(([subject, minutes]) => ({ subject, minutes }))
    .sort((a, b) => b.minutes - a.minutes || a.subject.localeCompare(b.subject));
}

export function lastStudiedBySubject(entries) {
  const last = new Map();
  for (const e of entries) {
    if (!last.has(e.subject) || e.date > last.get(e.subject)) last.set(e.subject, e.date);
  }
  return last;
}

function confidenceBySubject(entries) {
  const map = new Map();
  for (const e of entries) {
    const s = map.get(e.subject) ?? { subject: e.subject, total: 0, sessions: 0, lowest: 5, minutes: 0, lastDate: '' };
    s.total += e.confidence;
    s.sessions += 1;
    s.minutes += e.minutes;
    s.lowest = Math.min(s.lowest, e.confidence);
    if (e.date > s.lastDate) s.lastDate = e.date;
    map.set(e.subject, s);
  }
  return [...map.values()].map((s) => ({ ...s, average: s.total / s.sessions }));
}

export function weakestSubject(entries, method = 'average') {
  const subjects = confidenceBySubject(entries);
  if (!subjects.length) return null;

  const score = (s) => (method === 'lowest' ? s.lowest : s.average);
  subjects.sort((a, b) => {
    if (score(a) !== score(b)) return score(a) - score(b);
    if (a.minutes !== b.minutes) return a.minutes - b.minutes; // less time spent = weaker
    return a.subject.localeCompare(b.subject);
  });

  const { subject, average, lowest, sessions } = subjects[0];
  return { subject, average, lowest, sessions };
}

export function weeklyProgress(entries, goalHours, today, days = 7) {
  const minutes = minutesInLastDays(entries, days, today);
  const goalMinutes = Math.round(goalHours * 60);
  return {
    minutes,
    goalMinutes,
    remainingMinutes: Math.max(0, goalMinutes - minutes),
    percent: goalMinutes > 0 ? Math.min(100, Math.round((minutes / goalMinutes) * 100)) : 0,
    reached: minutes >= goalMinutes,
  };
}

export function minutesInPreviousWindow(entries, days, today) {
  return entries
    .filter((e) => {
      const diff = daysBetween(e.date, today);
      return diff >= days && diff < days * 2;
    })
    .reduce((sum, e) => sum + e.minutes, 0);
}

// Consecutive days with a session. If nothing is logged today yet, yesterday keeps the streak alive.
export function currentStreak(entries, today) {
  const dates = new Set(entries.map((e) => e.date));
  let day = dates.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (dates.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

// oldest to newest, one item per day including empty days
export function dailyMinutes(entries, days, today) {
  const totals = new Map();
  for (const e of entries) totals.set(e.date, (totals.get(e.date) ?? 0) + e.minutes);
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return { date, minutes: totals.get(date) ?? 0 };
  });
}

export function subjectSummary(entries) {
  const map = new Map();
  for (const e of entries) {
    const s = map.get(e.subject) ?? { subject: e.subject, minutes: 0, sessions: 0, total: 0 };
    s.minutes += e.minutes;
    s.sessions += 1;
    s.total += e.confidence;
    map.set(e.subject, s);
  }
  return [...map.values()]
    .map(({ total, ...s }) => ({ ...s, average: total / s.sessions }))
    .sort((a, b) => b.minutes - a.minutes || a.subject.localeCompare(b.subject));
}
