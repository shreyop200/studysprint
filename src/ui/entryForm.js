import { config } from '../config.js';
import { todayISO } from '../dates.js';
import { validateEntry } from '../validation.js';
import { $ } from './dom.js';
import { showToast } from './toast.js';

const FIELDS = ['date', 'subject', 'minutes', 'confidence'];

export function openEntryDrawer() {
  const drawer = document.getElementById('entry-drawer');
  if (drawer) drawer.hidden = false;
  requestAnimationFrame(() => {
    const subjectInput = document.getElementById('f-subject');
    if (subjectInput) subjectInput.focus();
  });
}

export function closeEntryDrawer() {
  const drawer = document.getElementById('entry-drawer');
  if (drawer) drawer.hidden = true;
}

// Open the same-page drawer with subject (and optional minutes) pre-filled
export function startLogging(subject, minutes = null) {
  document.dispatchEvent(new CustomEvent('prefill-entry', { detail: { subject, minutes } }));
  openEntryDrawer();
}

export function initEntryForm(state) {
  const drawer = $('#entry-drawer');
  const closeBtn = $('#drawer-close');
  const form = $('#entry-form');
  const title = $('#form-title');
  const submit = $('#form-submit');
  const cancel = $('#form-cancel');
  const datalist = $('#subject-options');
  const status = $('#form-status');

  let shownEditId = null;

  const inputFor = (name) =>
    name === 'confidence' ? form.querySelector('input[name="confidence"]') : form.elements[name];

  function showErrors(errors) {
    for (const name of FIELDS) {
      $(`[data-error="${name}"]`, form).textContent = errors[name] ?? '';
      form.querySelectorAll(`[name="${name}"]`).forEach((input) => {
        input.setAttribute('aria-invalid', String(Boolean(errors[name])));
      });
    }
    const first = FIELDS.find((name) => errors[name]);
    if (first) inputFor(first).focus();
  }

  function resetToBlank() {
    form.reset();
    form.elements.date.value = todayISO();
    showErrors({});
  }

  function fillFrom(entry) {
    form.elements.date.value = entry.date;
    form.elements.subject.value = entry.subject;
    form.elements.minutes.value = entry.minutes;
    form.querySelector(`input[name="confidence"][value="${entry.confidence}"]`).checked = true;
    showErrors({});
  }

  form.elements.date.value = todayISO();
  form.elements.date.max = config.allowFutureDates ? '' : todayISO();
  form.elements.date.min = config.limits.earliestDate;
  form.elements.minutes.max = config.limits.maxMinutesPerSession;
  form.elements.subject.maxLength = config.limits.maxSubjectLength + 20;
  $('#confidence-hint').textContent = config.confidence.hint;

  document.querySelectorAll('[data-action="open-add"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.get().editingId) state.cancelEdit();
      resetToBlank();
      openEntryDrawer();
    });
  });

  const handleClose = () => {
    if (state.get().editingId) state.cancelEdit();
    closeEntryDrawer();
  };

  closeBtn.addEventListener('click', handleClose);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) handleClose();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) handleClose();
  });

  form.addEventListener('input', (event) => {
    const name = event.target.name;
    if (FIELDS.includes(name)) {
      $(`[data-error="${name}"]`, form).textContent = '';
      event.target.setAttribute('aria-invalid', 'false');
    }
    status.textContent = '';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = validateEntry(
      {
        date: form.elements.date.value,
        subject: form.elements.subject.value,
        minutes: form.elements.minutes.value,
        confidence: form.elements.confidence.value,
      },
      { today: todayISO(), config }
    );

    if (!result.ok) {
      showErrors(result.errors);
      return;
    }

    const editing = state.get().editingId;
    if (editing) {
      state.updateEntry(editing, result.value);
      showToast(`Updated ${result.value.subject} session`);
    } else {
      state.addEntry(result.value);
      showToast(`Logged ${result.value.minutes}m of ${result.value.subject}`);
    }

    resetToBlank();
    closeEntryDrawer();
  });

  cancel.addEventListener('click', handleClose);

  document.addEventListener('prefill-entry', (event) => {
    if (state.get().editingId) state.cancelEdit();
    resetToBlank();
    if (event.detail.subject) form.elements.subject.value = event.detail.subject;
    if (event.detail.minutes) form.elements.minutes.value = event.detail.minutes;
    requestAnimationFrame(() => form.elements.minutes.focus());
  });

  state.subscribe(({ entries, profile, editingId }) => {
    const subjects = new Set([
      ...(profile?.subjects || []),
      ...config.defaultSubjects,
      ...entries.map((e) => e.subject),
    ]);
    datalist.replaceChildren(
      ...[...subjects].sort().map((name) => Object.assign(document.createElement('option'), { value: name }))
    );

    if (editingId === shownEditId) return;
    shownEditId = editingId;

    const entry = entries.find((e) => e.id === editingId);
    if (entry) {
      fillFrom(entry);
      title.textContent = 'Edit session';
      submit.textContent = 'Save changes';
      cancel.hidden = false;
      openEntryDrawer();
    } else {
      resetToBlank();
      title.textContent = 'Log a session';
      submit.textContent = 'Add session';
      cancel.hidden = true;
    }
  });
}
