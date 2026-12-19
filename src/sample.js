import { addDays } from './dates.js';

// [days ago, subject, minutes, confidence]
const rows = [
  [0, 'Maths', 45, 3],
  [1, 'English', 30, 4],
  [1, 'Maths', 60, 3],
  [2, 'Computer Science', 90, 4],
  [3, 'History', 40, 2],
  [4, 'Science', 50, 2],
  [5, 'Maths', 55, 3],
  [6, 'English', 35, 5],
  [8, 'Science', 60, 2],
  [9, 'History', 30, 3],
];

export function sampleEntries(today) {
  return rows.map(([ago, subject, minutes, confidence], i) => ({
    date: addDays(today, -ago),
    subject,
    minutes,
    confidence,
    createdAt: Date.now() - i,
  }));
}
