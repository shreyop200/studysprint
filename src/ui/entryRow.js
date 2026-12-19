import { formatDate, formatMinutes } from '../dates.js';
import { navigate } from '../router.js';
import { el } from './dom.js';

function confidenceDots(level) {
  const dots = [1, 2, 3, 4, 5].map((n) => el('span', { class: n <= level ? 'dot on' : 'dot' }));
  return el('span', { class: 'dots', role: 'img', 'aria-label': `Confidence ${level} out of 5` }, ...dots);
}

// One session in a list. Used by History and by the dashboard's recent sessions.
export function entryRow(entry, { today, editingId, state }) {
  const label = `${entry.subject} on ${formatDate(entry.date, today)}`;

  return el(
    'li',
    { class: entry.id === editingId ? 'entry is-editing' : 'entry' },
    el(
      'div',
      { class: 'entry-main' },
      el('strong', { class: 'entry-subject' }, entry.subject),
      el('span', { class: 'entry-date' }, formatDate(entry.date, today))
    ),
    el(
      'div',
      { class: 'entry-meta' },
      el('span', { class: 'entry-minutes' }, formatMinutes(entry.minutes)),
      confidenceDots(entry.confidence)
    ),
    el(
      'div',
      { class: 'entry-actions' },
      el(
        'button',
        {
          type: 'button',
          class: 'btn btn-small',
          'aria-label': `Edit ${label}`,
          onclick: () => {
            navigate('add');
            state.startEdit(entry.id);
          },
        },
        'Edit'
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'btn btn-small btn-danger',
          'aria-label': `Delete ${label}`,
          onclick: () => {
            if (confirm(`Delete this ${entry.subject} session?`)) state.removeEntry(entry.id);
          },
        },
        'Delete'
      )
    )
  );
}
