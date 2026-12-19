import { $, el } from './dom.js';
import { startLogging } from './entryForm.js';
import { launchFocus } from './focus.js';
import { showToast } from './toast.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const START_HOUR = 6; // 6 AM
const END_HOUR = 22; // 10 PM
const HOUR_PX = 52;

const BLOCK_GRADIENTS = [
  'linear-gradient(135deg, #3b82f6, #2563eb)',
  'linear-gradient(135deg, #8b5cf6, #6d28d9)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #ec4899, #db2777)',
  'linear-gradient(135deg, #06b6d4, #0891b2)',
];

function colorForSubject(subject) {
  let hash = 0;
  for (let i = 0; i < subject.length; i++) hash = (hash * 31 + subject.charCodeAt(i)) >>> 0;
  return BLOCK_GRADIENTS[hash % BLOCK_GRADIENTS.length];
}

function todayDayName() {
  const idx = new Date().getDay();
  return DAYS[idx === 0 ? 6 : idx - 1];
}

function toMinutes(hhmm) {
  const [h, m] = (hhmm || '16:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 16) * 60 + (Number.isFinite(m) ? m : 0);
}

function formatHourLabel(h) {
  if (h === 12) return '12 PM';
  if (h > 12) return `${h - 12} PM`;
  return `${h} AM`;
}

export function initTimetable(state) {
  const form = $('#tt-form');
  const daySel = $('#tt-day');
  const subInput = $('#tt-subject');
  const startInput = $('#tt-start');
  const endInput = $('#tt-end');
  const typeSel = $('#tt-type');
  const grid = $('#tt-grid');
  const mobileTabs = $('#tt-mobile-tabs');

  let activeMobileDay = todayDayName();
  daySel.value = activeMobileDay;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = subInput.value.trim().replace(/\s+/g, ' ');
    if (!subject) {
      subInput.focus();
      return;
    }
    const start = startInput.value || '16:00';
    const end = endInput.value || '17:00';
    if (toMinutes(end) <= toMinutes(start)) {
      showToast('End time must be after start time.');
      return;
    }
    state.addTimetableSlot({
      day: daySel.value,
      subject,
      start,
      end,
      type: typeSel ? typeSel.value : 'Study',
    });
    subInput.value = '';
    showToast(`Scheduled ${subject} on ${daySel.value}`);
  });

  function renderMobileTabs(todayName) {
    mobileTabs.replaceChildren(
      ...DAYS.map((d) =>
        el(
          'button',
          {
            type: 'button',
            class: 'pick-chip',
            'aria-pressed': String(d === activeMobileDay),
            onclick: () => {
              activeMobileDay = d;
              render(state.get().timetable, todayName);
            },
          },
          d
        )
      )
    );
  }

  function render(slots, todayName) {
    renderMobileTabs(todayName);

    const hours = [];
    for (let h = START_HOUR; h < END_HOUR; h++) hours.push(h);

    const timeRail = el(
      'div',
      { class: 'tt-time-rail' },
      ...hours.map((h) => el('div', { class: 'tt-hour-label' }, formatHourLabel(h)))
    );

    const headerCells = [
      el('div', { class: 'tt-corner' }, 'Time'),
      ...DAYS.map((day) =>
        el(
          'div',
          {
            class: `tt-day-head${day === todayName ? ' is-today' : ''}${day !== activeMobileDay ? ' is-mobile-hidden' : ''}`,
          },
          day
        )
      ),
    ];

    const lanes = DAYS.map((day) => {
      const daySlots = slots
        .filter((s) => s.day === day)
        .sort((a, b) => (a.start || '').localeCompare(b.start || ''));

      const blocks = daySlots.map((slot) => {
        const startM = Math.max(START_HOUR * 60, toMinutes(slot.start));
        const endM = Math.min(END_HOUR * 60, Math.max(startM + 30, toMinutes(slot.end)));
        const topPx = ((startM - START_HOUR * 60) / 60) * HOUR_PX;
        const heightPx = Math.max(44, ((endM - startM) / 60) * HOUR_PX - 3);
        const durMins = Math.max(15, toMinutes(slot.end) - toMinutes(slot.start));

        return el(
          'div',
          {
            class: 'tt-block',
            style: `top:${topPx.toFixed(1)}px;height:${heightPx.toFixed(1)}px;background:${colorForSubject(slot.subject)}`,
          },
          el(
            'div',
            {},
            el('div', { class: 'tt-block-title' }, slot.subject),
            el('div', { class: 'tt-block-meta' }, `${slot.start}–${slot.end} · ${slot.type || 'Study'}`)
          ),
          el(
            'div',
            { class: 'tt-block-actions' },
            el(
              'button',
              {
                type: 'button',
                class: 'tt-block-btn',
                onclick: () => launchFocus(slot.subject, durMins),
              },
              'Focus'
            ),
            el(
              'button',
              {
                type: 'button',
                class: 'tt-block-btn',
                onclick: () => startLogging(slot.subject, durMins),
              },
              'Log'
            ),
            el(
              'button',
              {
                type: 'button',
                class: 'tt-block-btn',
                'aria-label': `Remove ${slot.subject}`,
                onclick: () => state.removeTimetableSlot(slot.id),
              },
              '×'
            )
          )
        );
      });

      return el(
        'div',
        {
          class: `tt-day-lane${day === todayName ? ' is-today' : ''}${day !== activeMobileDay ? ' is-mobile-hidden' : ''}`,
        },
        ...blocks
      );
    });

    grid.replaceChildren(
      el('div', { class: 'tt-hourly-grid' }, ...headerCells, timeRail, ...lanes)
    );
  }

  state.subscribe(({ timetable }) => {
    render(timetable || [], todayDayName());
  });
}
