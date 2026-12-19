import { daysBetween, formatHours } from './dates.js';
import { lastStudiedBySubject, weakestSubject, weeklyProgress } from './stats.js';

// Returns [{ kind: 'warn' | 'good' | 'info', text }]
export function buildAlerts(entries, goalHours, today, config) {
  const alerts = [];

  if (!entries.length) {
    alerts.push({ kind: 'info', text: 'Log your first session and your reminders will show up here.' });
  }

  const idle = [...lastStudiedBySubject(entries)]
    .map(([subject, last]) => ({ subject, days: daysBetween(last, today) }))
    .filter((s) => s.days >= config.inactivityAlertDays)
    .sort((a, b) => b.days - a.days)
    .slice(0, config.maxInactivityAlerts);

  for (const { subject, days } of idle) {
    alerts.push({ kind: 'warn', text: `You haven't studied ${subject} for ${days} days. Time to revise it!` });
  }

  const week = weeklyProgress(entries, goalHours, today, config.weekLengthDays);
  if (week.reached) {
    alerts.push({ kind: 'good', text: `You've hit this week's ${goalHours}-hour target. Nice work.` });
  } else {
    alerts.push({
      kind: 'warn',
      text: `You're ${formatHours(week.remainingMinutes)} short of this week's target.`,
    });
  }

  const weak = weakestSubject(entries, config.weakestSubjectMethod);
  if (weak && weak.average < config.lowConfidenceBelow) {
    alerts.push({
      kind: 'info',
      text: `Your confidence in ${weak.subject} is low (${weak.average.toFixed(1)} out of 5). A short revision session would help.`,
    });
  }

  return alerts;
}
