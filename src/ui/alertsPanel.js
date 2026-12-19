import { config } from '../config.js';
import { todayISO } from '../dates.js';
import { buildAlerts } from '../alerts.js';
import { $, el } from './dom.js';

export function initAlerts(state) {
  const root = $('#alerts');

  state.subscribe(({ entries, goal }) => {
    const alerts = buildAlerts(entries, goal, todayISO(), config);
    root.replaceChildren(
      ...alerts.map((a) => el('li', { class: `alert alert-${a.kind}` }, a.text))
    );
  });
}
