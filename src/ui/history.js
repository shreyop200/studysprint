import { todayISO, formatMinutes } from '../dates.js';
import { applyFilters, sortNewestFirst } from '../filters.js';
import { $, el } from './dom.js';
import { entryRow } from './entryRow.js';

const option = (value, text) => Object.assign(document.createElement('option'), { value, textContent: text });

export function initHistory(state) {
  const list = $('#history-list');
  const summary = $('#history-summary');
  const subjectSelect = $('#filter-subject');
  const from = $('#filter-from');
  const to = $('#filter-to');
  const query = $('#filter-query');
  const clear = $('#filter-clear');
  const empty = $('#history-empty');
  const noMatch = $('#history-no-match');

  subjectSelect.addEventListener('change', () => state.setFilters({ subject: subjectSelect.value }));
  from.addEventListener('change', () => state.setFilters({ from: from.value }));
  to.addEventListener('change', () => state.setFilters({ to: to.value }));
  query.addEventListener('input', () => state.setFilters({ query: query.value }));
  clear.addEventListener('click', () => {
    from.value = '';
    to.value = '';
    query.value = '';
    state.clearFilters();
  });

  state.subscribe(({ entries, filters, editingId }) => {
    const today = todayISO();

    // keep the subject dropdown in sync without losing the current choice
    const subjects = [...new Set(entries.map((e) => e.subject))].sort();
    subjectSelect.replaceChildren(option('', 'All subjects'), ...subjects.map((s) => option(s, s)));
    subjectSelect.value = subjects.includes(filters.subject) ? filters.subject : '';

    const visible = sortNewestFirst(applyFilters(entries, filters));
    clear.hidden = !Object.values(filters).some(Boolean);

    const minutes = visible.reduce((sum, e) => sum + e.minutes, 0);
    summary.textContent = entries.length
      ? `Showing ${visible.length} of ${entries.length} ${entries.length === 1 ? 'session' : 'sessions'}, ${formatMinutes(minutes)} total`
      : '';

    empty.hidden = entries.length > 0;
    noMatch.hidden = !(entries.length > 0 && visible.length === 0);
    list.replaceChildren(...visible.map((e) => entryRow(e, { today, editingId, state })));
  });
}
