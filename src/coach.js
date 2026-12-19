import { daysBetween, formatHours } from './dates.js';
import { currentStreak, lastStudiedBySubject, weakestSubject, weeklyProgress } from './stats.js';

// Rule-based suggestions built from the student's own log. No model, no network.
export function coachAdvice(entries, goalHours, today, config) {
  if (!entries.length) {
    return { lines: ['Log a couple of sessions and this will point you at what to study next.'], focus: null };
  }

  const lines = [];
  let focus = null;

  const streak = currentStreak(entries, today);
  if (streak >= 2) lines.push(`${streak} days in a row. Keep it going.`);

  const idle = [...lastStudiedBySubject(entries)]
    .map(([subject, last]) => ({ subject, days: daysBetween(last, today) }))
    .sort((a, b) => b.days - a.days)[0];
  const weak = weakestSubject(entries, config.weakestSubjectMethod);

  if (idle.days >= config.inactivityAlertDays) {
    focus = idle.subject;
    lines.push(`${idle.subject} has been untouched for ${idle.days} days. Start there.`);
  } else if (weak) {
    focus = weak.subject;
    lines.push(`Your lowest confidence is in ${weak.subject}. A session there would balance the week.`);
  }

  const week = weeklyProgress(entries, goalHours, today, config.weekLengthDays);
  lines.push(
    week.reached
      ? "This week's goal is covered."
      : `${formatHours(week.remainingMinutes)} left to reach this week's goal.`
  );

  return { lines, focus };
}
