import { isValidISO } from './dates.js';

export function cleanSubject(raw) {
  return String(raw ?? '').trim().replace(/\s+/g, ' ');
}

export function validateEntry(input, { today, config }) {
  const errors = {};
  const { limits, confidence } = config;

  const date = String(input.date ?? '').trim();
  if (!date) errors.date = 'Pick a date.';
  else if (!isValidISO(date)) errors.date = "That date doesn't exist.";
  else if (!config.allowFutureDates && date > today) errors.date = "A session can't be in the future.";
  else if (date < limits.earliestDate) errors.date = `Dates before ${limits.earliestDate} aren't accepted.`;

  const subject = cleanSubject(input.subject);
  if (!subject) errors.subject = 'Enter a subject.';
  else if (subject.length > limits.maxSubjectLength) {
    errors.subject = `Keep the subject under ${limits.maxSubjectLength} characters.`;
  }

  const rawMinutes = String(input.minutes ?? '').trim();
  const minutes = Number(rawMinutes);
  if (!rawMinutes) errors.minutes = 'Enter the minutes you studied.';
  else if (!Number.isFinite(minutes)) errors.minutes = 'Minutes must be a number.';
  else if (minutes <= 0) errors.minutes = 'Minutes must be more than 0.';
  else if (!Number.isInteger(minutes)) errors.minutes = 'Use whole minutes.';
  else if (minutes > limits.maxMinutesPerSession) {
    errors.minutes = `That's over ${limits.maxMinutesPerSession} minutes for one session.`;
  }

  const rawConf = String(input.confidence ?? '').trim();
  const conf = Number(rawConf);
  if (!rawConf) errors.confidence = 'Rate your confidence from 1 to 5.';
  else if (!Number.isInteger(conf) || conf < confidence.min || conf > confidence.max) {
    errors.confidence = `Confidence must be ${confidence.min} to ${confidence.max}.`;
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, errors, value: { date, subject, minutes, confidence: conf } };
}

export function validateGoal(raw, config) {
  const text = String(raw ?? '').trim();
  const hours = Number(text);
  if (!text) return { ok: false, error: 'Enter your weekly goal in hours.' };
  if (!Number.isFinite(hours) || hours <= 0) return { ok: false, error: 'Goal must be more than 0 hours.' };
  if (hours > config.maxWeeklyGoalHours) {
    return { ok: false, error: `Goal can't be more than ${config.maxWeeklyGoalHours} hours.` };
  }
  return { ok: true, value: Math.round(hours * 10) / 10 };
}
