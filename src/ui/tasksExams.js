import { todayISO, daysBetween } from '../dates.js';
import { $, el } from './dom.js';
import { showToast } from './toast.js';

export function initTasksExams(state) {
  const taskForm = $('#task-form');
  const taskTitle = $('#task-title-input');
  const taskSub = $('#task-subject-input');
  const taskDue = $('#task-due-input');
  const taskList = $('#task-list');

  const examForm = $('#exam-form');
  const examTitle = $('#exam-title-input');
  const examDate = $('#exam-date-input');
  const examList = $('#exam-list');

  examDate.min = todayISO();

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = taskTitle.value.trim();
    if (!title) {
      taskTitle.focus();
      return;
    }
    state.addTask({
      title,
      subject: taskSub.value.trim(),
      dueDate: taskDue.value || '',
    });
    taskTitle.value = '';
    taskSub.value = '';
    taskDue.value = '';
    showToast('Task added');
  });

  examForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = examTitle.value.trim();
    const date = examDate.value;
    if (!title || !date) return;
    state.addExam({ title, date });
    examTitle.value = '';
    examDate.value = '';
    showToast(`Exam added: ${title}`);
  });

  state.subscribe(({ tasks, exams }) => {
    const today = todayISO();

    const sortedTasks = [...(tasks || [])].sort((a, b) => Number(a.done) - Number(b.done));
    if (!sortedTasks.length) {
      taskList.replaceChildren(el('p', { class: 'muted' }, 'No tasks yet. Add an assignment or revision checklist item above.'));
    } else {
      taskList.replaceChildren(
        ...sortedTasks.map((t) =>
          el(
            'div',
            { class: `task-item${t.done ? ' is-done' : ''}` },
            el(
              'label',
              { class: 'task-left' },
              el('input', {
                type: 'checkbox',
                checked: t.done,
                onchange: () => state.toggleTask(t.id),
              }),
              el(
                'div',
                {},
                el('div', { class: 'task-title' }, t.title),
                t.subject || t.dueDate
                  ? el(
                      'div',
                      { class: 'muted', style: 'font-size:0.78rem' },
                      [t.subject, t.dueDate ? `Due ${t.dueDate}` : ''].filter(Boolean).join(' · ')
                    )
                  : null
              )
            ),
            el(
              'button',
              {
                type: 'button',
                class: 'tt-mini-btn',
                'aria-label': `Delete ${t.title}`,
                onclick: () => state.removeTask(t.id),
              },
              '×'
            )
          )
        )
      );
    }

    const sortedExams = [...(exams || [])].sort((a, b) => a.date.localeCompare(b.date));
    if (!sortedExams.length) {
      examList.replaceChildren(el('p', { class: 'muted' }, 'No upcoming exams added yet.'));
    } else {
      examList.replaceChildren(
        ...sortedExams.map((exam) => {
          const diff = daysBetween(today, exam.date);
          const label = diff === 0 ? 'Today!' : diff === 1 ? 'Tomorrow' : diff > 0 ? `${diff} days` : 'Passed';
          return el(
            'div',
            { class: 'exam-item' },
            el('div', {}, el('strong', {}, exam.title), el('p', { class: 'muted', style: 'font-size:0.8rem' }, exam.date)),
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
    }
  });
}
