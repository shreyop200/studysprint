export const emptyFilters = () => ({ subject: '', from: '', to: '', query: '' });

export function applyFilters(entries, { subject, from, to, query }) {
  const q = query.trim().toLowerCase();
  return entries.filter((e) => {
    if (subject && e.subject !== subject) return false;
    if (from && e.date < from) return false;
    if (to && e.date > to) return false;
    if (q && !e.subject.toLowerCase().includes(q)) return false;
    return true;
  });
}

// newest first; same-day sessions fall back to when they were logged
export function sortNewestFirst(entries) {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  });
}
