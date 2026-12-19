import { config } from '../config.js';
import { todayISO } from '../dates.js';
import { sortNewestFirst } from '../filters.js';
import { $ } from './dom.js';
import { entryRow } from './entryRow.js';

export function initRecent(state) {
  const list = $('#recent-list');
  const empty = $('#recent-empty');

  state.subscribe(({ entries, editingId }) => {
    const today = todayISO();
    const latest = sortNewestFirst(entries).slice(0, config.recentSessionsShown);
    empty.hidden = entries.length > 0;
    list.replaceChildren(...latest.map((e) => entryRow(e, { today, editingId, state })));
  });
}
