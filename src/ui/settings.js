import { todayISO } from '../dates.js';
import { sampleEntries } from '../sample.js';
import { $ } from './dom.js';
import { showToast } from './toast.js';

export function initSettings(state) {
  const form = $('#name-form');
  const input = $('#name-input');
  const error = $('#name-error');
  const status = $('#name-status');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    status.textContent = '';
    if (!name) error.textContent = 'Enter a name to show in the greeting.';
    else if (name.length > 30) error.textContent = 'Keep it under 30 characters.';
    else {
      error.textContent = '';
      state.setName(name);
      status.textContent = 'Saved.';
      showToast(`Greeting updated to ${name}`);
    }
  });

  document.querySelectorAll('[data-action="load-sample"]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.addMany(sampleEntries(todayISO()));
      showToast('Sample study sessions loaded!');
    })
  );

  document.querySelectorAll('[data-action="export-json"]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const s = state.get();
      const payload = {
        exportedAt: new Date().toISOString(),
        name: s.name,
        goal: s.goal,
        profile: s.profile,
        entries: s.entries,
        timetable: s.timetable,
        exams: s.exams,
        tasks: s.tasks,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `studysprint-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported as JSON');
    })
  );

  document.querySelectorAll('[data-action="clear-all"]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const s = state.get();
      if (!s.entries.length && !s.timetable.length && !s.exams.length && !s.tasks.length) return;
      if (confirm('Delete every saved session, planner block, task, and reset the goal? This cannot be undone.')) {
        state.clearAll();
        showToast('All local data cleared');
      }
    })
  );

  state.subscribe(({ name }) => {
    if (document.activeElement !== input) input.value = name;
  });
}
