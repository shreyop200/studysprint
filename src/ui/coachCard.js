import { config } from '../config.js';
import { todayISO } from '../dates.js';
import { coachAdvice } from '../coach.js';
import { $, el } from './dom.js';
import { startLogging } from './entryForm.js';

export function initCoach(state) {
  const root = $('#coach');

  state.subscribe(({ entries, goal }) => {
    const { lines, focus } = coachAdvice(entries, goal, todayISO(), config);
    root.replaceChildren(
      el('ul', { class: 'coach-lines' }, ...lines.map((line) => el('li', {}, line))),
      el('button', { type: 'button', class: 'btn btn-primary', onclick: () => startLogging(focus ?? '') }, 'Plan my next session'),
      el('p', { class: 'hint' }, 'Built from your own log. Nothing leaves this browser.')
    );
  });
}
