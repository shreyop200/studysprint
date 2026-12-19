import { addDays, daysBetween } from './dates.js';

export function todayMinutes(entries, today) {
  return entries.filter((e) => e.date === today).reduce((s, e) => s + e.minutes, 0);
}

export function computeXP(entries, streak) {
  const totalMinutes = entries.reduce((s, e) => s + e.minutes, 0);
  const xp = totalMinutes * 2 + entries.length * 15 + streak * 25;
  const perLevel = 300;
  const level = Math.floor(xp / perLevel) + 1;
  const inLevel = xp % perLevel;
  const toNext = perLevel - inLevel;
  const pct = Math.round((inLevel / perLevel) * 100);
  return { xp, level, inLevel, toNext, pct, totalMinutes };
}

export function personalRecords(entries) {
  if (!entries.length) {
    return { bestDay: null, bestWeek: null, longestStreak: 0, totalSessions: 0 };
  }

  const byDate = new Map();
  for (const e of entries) {
    byDate.set(e.date, (byDate.get(e.date) || 0) + e.minutes);
  }

  let bestDay = null;
  for (const [date, minutes] of byDate) {
    if (!bestDay || minutes > bestDay.minutes) bestDay = { date, minutes };
  }

  const sortedDates = [...byDate.keys()].sort();
  let longestStreak = 0;
  let run = 0;
  let prev = null;
  for (const d of sortedDates) {
    if (prev && daysBetween(prev, d) === 1) run += 1;
    else run = 1;
    if (run > longestStreak) longestStreak = run;
    prev = d;
  }

  // Rolling 7-day best week
  let bestWeek = null;
  for (const endDate of sortedDates) {
    const startDate = addDays(endDate, -6);
    let mins = 0;
    for (const [d, m] of byDate) {
      if (d >= startDate && d <= endDate) mins += m;
    }
    if (!bestWeek || mins > bestWeek.minutes) bestWeek = { startDate, endDate, minutes: mins };
  }

  return { bestDay, bestWeek, longestStreak, totalSessions: entries.length };
}

export function activityHeatmap(entries, today, weeks = 16) {
  const byDate = new Map();
  for (const e of entries) {
    byDate.set(e.date, (byDate.get(e.date) || 0) + e.minutes);
  }

  const totalDays = weeks * 7;
  const cells = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const minutes = byDate.get(date) || 0;
    const level = minutes === 0 ? 0 : minutes < 30 ? 1 : minutes < 60 ? 2 : minutes < 120 ? 3 : 4;
    cells.push({ date, minutes, level });
  }
  return cells;
}

export function computeMilestones(entries, streak, level) {
  const totalMins = entries.reduce((s, e) => s + e.minutes, 0);
  const totalHrs = Math.floor(totalMins / 60);
  return [
    {
      label: '10 hours studied',
      current: Math.min(totalHrs, 10),
      target: 10,
      unit: 'h',
      pct: Math.min(100, Math.round((totalMins / 600) * 100)),
      note: totalMins >= 600 ? 'Unlocked!' : `${Math.max(0, 10 - totalHrs)}h remaining`,
    },
    {
      label: '7-day study streak',
      current: Math.min(streak, 7),
      target: 7,
      unit: 'd',
      pct: Math.min(100, Math.round((streak / 7) * 100)),
      note: streak >= 7 ? 'Unlocked!' : `${Math.max(0, 7 - streak)} more days to go`,
    },
    {
      label: `Level ${level + 1}`,
      current: level,
      target: level + 1,
      unit: '',
      pct: computeXP(entries, streak).pct,
      note: `${computeXP(entries, streak).toNext} XP to level ${level + 1}`,
    },
  ];
}
