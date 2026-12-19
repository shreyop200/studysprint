import { todayISO, daysBetween } from '../dates.js';
import { $, el } from './dom.js';
import { showToast } from './toast.js';

export function initExams(state) {
  const toggle = $('#exam-toggle');
  const form = $('#exam-form');
  const titleInput = $('#exam-title-input');
  const dateInput = $('#exam-date-input');
  const list = $('#exam-list');

  dateInput.min = todayISO();

  toggle.addEventListener('click', () => {
    form.hidden = !form.hidden;
    if (!form.hidden) titleInput.focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const date = dateInput.value;
    if (!title || !date) return;
    state.addExam({ title, date });
    titleInput.value = '';
    dateInput.value = '';
    form.hidden = true;
    showToast(`Added exam: ${title}`);
  });

  state.subscribe(({ exams }) => {
    const today = todayISO();
    const sorted = [...(exams || [])].sort((a, b) => a.date.localeCompare(b.date));

    if (!sorted.length) {
      list.replaceChildren(el('p', { class: 'muted' }, 'No upcoming exams added. Click "+ Add exam" to track countdowns.'));
      return;
    }

    list.replaceChildren(
      ...sorted.map((exam) => {
        const diff = daysBetween(today, exam.date);
        const label = diff === 0 ? 'Today!' : diff === 1 ? 'Tomorrow' : diff > 0 ? `${diff} days` : 'Passed';
        return el(
          'div',
          { class: 'exam-item' },
          el(
            'div',
            {},
            el('strong', {}, exam.title),
            el('p', { class: 'muted', style: 'font-size:0.8rem' }, exam.date)
          ),
          el(
            'div',
            { class: 'row', style: 'align-items:center' },
            el('span', { class: 'exam-days' }, label),
            el(
              'button',
              {
                type: 'button',
                class: 'tt-mini-btn',
                'aria-label': `Remove ${exam.title}`,
                onclick: () => state.removeExam(exam.id),
              },
              '×'
            )
          )
        );
      })
    );
  });
}
