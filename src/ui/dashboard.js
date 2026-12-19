import { config } from '../config.js';
import { todayISO, formatHours, hoursShort, daysBetween, formatMinutes } from '../dates.js';
import { currentStreak, minutesInPreviousWindow, weakestSubject, weeklyProgress } from '../stats.js';
import { todayMinutes, computeXP, activityHeatmap } from '../gamification.js';
import { validateGoal, validateEntry } from '../validation.js';
import { $, el } from './dom.js';
import { startLogging } from './entryForm.js';
import { showToast } from './toast.js';

function greetingFor(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function tile(label, value, note, { tone = '', bar = null } = {}) {
  return el(
    'div',
    { class: 'stat' },
    el('p', { class: 'stat-label' }, label),
    el('p', { class: 'stat-value' }, value),
    bar === null
      ? null
      : el('div', { class: 'mini', 'aria-hidden': 'true' }, el('span', { style: `width:${bar}%` })),
    el('p', { class: `stat-note ${tone}` }, note)
  );
}

function weekDelta(current, previous) {
  if (!current && !previous) return { text: 'No sessions yet', tone: '' };
  const diff = current - previous;
  if (diff === 0) return { text: 'Same as the previous 7 days', tone: '' };
  const sign = diff > 0 ? '+' : '−';
  return { text: `${sign}${hoursShort(Math.abs(diff))} vs previous 7 days`, tone: diff > 0 ? 'up' : 'down' };
}

export function renderHeatmap(root, entries, today, weeks = 16) {
  const cells = activityHeatmap(entries, today, weeks);
  const cols = [];
  for (let w = 0; w < weeks; w++) {
    const colCells = cells.slice(w * 7, (w + 1) * 7).map((c) =>
      el('span', {
        class: `hm-cell hm-l${c.level}`,
        title: `${c.date}: ${c.minutes ? formatMinutes(c.minutes) : 'No study'}`,
      })
    );
    cols.push(el('div', { class: 'heatmap-col' }, ...colCells));
  }
  const activeDays = cells.filter((c) => c.minutes > 0).length;
  root.replaceChildren(
    el('div', { class: 'heatmap-grid', style: `grid-template-columns:repeat(${weeks}, minmax(0, 1fr))` }, ...cols),
    el(
      'div',
      { class: 'heatmap-legend' },
      el('span', {}, `${activeDays} active days in the last ${weeks} weeks`),
      el(
        'span',
        { class: 'hm-scale' },
        'Less',
        el('span', { class: 'hm-cell' }),
        el('span', { class: 'hm-cell hm-l1' }),
        el('span', { class: 'hm-cell hm-l2' }),
        el('span', { class: 'hm-cell hm-l3' }),
        el('span', { class: 'hm-cell hm-l4' }),
        'More'
      )
    )
  );
}

export function initDashboard(state) {
  const greeting = $('#greeting');
  const streakChip = $('#streak-chip');
  const levelChip = $('#level-chip');
  const statsRoot = $('#stats');
  const weakRoot = $('#weakest');
  const dashHeatmap = $('#dash-heatmap');
  const dashUpcoming = $('#dash-upcoming');

  const bar = $('#progress-bar');
  const fill = $('#progress-fill');
  const goalBig = $('#goal-big');
  const progressText = $('#progress-text');
  const progressPct = $('#progress-pct');
  const progressNote = $('#progress-note');
  const goalForm = $('#goal-form');
  const goalInput = $('#goal-input');
  const goalError = $('#goal-error');
  const goalToggle = $('#goal-toggle');

  // Inline Quick Log on Dashboard (same page, zero reload!)
  const quickToggle = $('#toggle-inline-log');
  const quickCard = $('#quick-log-card');
  const inlineForm = $('#inline-entry-form');
  const inlineError = $('#inline-form-error');

  if (inlineForm) {
    inlineForm.elements.date.value = todayISO();
    inlineForm.elements.date.max = config.allowFutureDates ? '' : todayISO();
    inlineForm.elements.date.min = config.limits.earliestDate;

    quickToggle?.addEventListener('click', () => {
      quickCard.hidden = !quickCard.hidden;
      quickToggle.setAttribute('aria-expanded', String(!quickCard.hidden));
    });

    inlineForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = validateEntry(
        {
          date: inlineForm.elements.date.value,
          subject: inlineForm.elements.subject.value,
          minutes: inlineForm.elements.minutes.value,
          confidence: inlineForm.elements.confidence.value,
        },
        { today: todayISO(), config }
      );
      if (!result.ok) {
        const firstErr = Object.values(result.errors)[0];
        inlineError.textContent = firstErr || 'Check your inputs.';
        return;
      }
      inlineError.textContent = '';
      state.addEntry(result.value);
      inlineForm.elements.subject.value = '';
      inlineForm.elements.minutes.value = '';
      showToast(`Logged ${result.value.minutes}m of ${result.value.subject}`);
    });
  }

  function setFormOpen(open) {
    goalForm.hidden = !open;
    goalToggle.setAttribute('aria-expanded', String(open));
    goalToggle.textContent = open ? 'Close' : 'Change';
    if (open) goalInput.focus();
  }

  goalToggle.addEventListener('click', () => setFormOpen(goalForm.hidden));

  goalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = validateGoal(goalInput.value, config);
    goalError.textContent = result.ok ? '' : result.error;
    goalInput.setAttribute('aria-invalid', String(!result.ok));
    if (result.ok) {
      state.setGoal(result.value);
      setFormOpen(false);
      showToast(`Weekly goal updated to ${result.value}h`);
    }
  });

  state.subscribe(({ entries, goal, name, exams, tasks }) => {
    const today = todayISO();
    const days = config.weekLengthDays;
    const week = weeklyProgress(entries, goal, today, days);
    const todayMins = todayMinutes(entries, today);
    const previous = minutesInPreviousWindow(entries, days, today);
    const streak = currentStreak(entries, today);
    const xpInfo = computeXP(entries, streak);
    const weak = weakestSubject(entries, config.weakestSubjectMethod);
    const delta = weekDelta(week.minutes, previous);
    const dayWord = (n) => (n === 1 ? 'day' : 'days');

    greeting.textContent = `${greetingFor(new Date().getHours())}, ${name}`;
    streakChip.textContent = `Streak: ${streak} ${dayWord(streak)}`;
    if (levelChip) levelChip.textContent = `Lvl ${xpInfo.level} · ${xpInfo.xp} XP`;

    statsRoot.replaceChildren(
      tile('Last 7 days', hoursShort(week.minutes), delta.text, { tone: delta.tone }),
      tile('Today', hoursShort(todayMins), todayMins ? 'Logged today' : 'Start a sprint today'),
      tile('Weekly goal', `${week.percent}%`, `of ${goal} h`, { bar: week.percent }),
      tile(`Level ${xpInfo.level}`, `${xpInfo.xp} XP`, `${xpInfo.toNext} XP to next level`, { bar: xpInfo.pct })
    );

    // goal card
    goalBig.textContent = `${goal} h`;
    fill.style.width = `${week.percent}%`;
    fill.classList.toggle('is-done', week.reached);
    bar.setAttribute('aria-valuenow', String(week.percent));
    progressText.textContent = `${Math.round(week.minutes / 6) / 10} / ${goal} h`;
    progressPct.textContent = `${week.percent}%`;
    progressNote.textContent = week.reached
      ? 'Target reached.'
      : `${formatHours(week.remainingMinutes)} to go.`;
    if (document.activeElement !== goalInput) goalInput.value = goal;

    // weakest subject card
    if (!weak) {
      weakRoot.replaceChildren(el('p', { class: 'empty-line' }, 'Rate a few sessions and your weakest subject shows up here.'));
    } else {
      const avg = Number(weak.average.toFixed(1));
      weakRoot.replaceChildren(
        el('p', { class: 'weak-name' }, weak.subject),
        el(
          'p',
          { class: 'weak-score' },
          config.weakestSubjectMethod === 'lowest'
            ? `Lowest rating: ${weak.lowest}/5`
            : `Average confidence: ${avg}/5`
        ),
        el('p', { class: 'muted' }, `Consider revising ${weak.subject} soon.`),
        el('button', { type: 'button', class: 'btn btn-small', onclick: () => startLogging(weak.subject) }, 'Log a session')
      );
    }

    if (dashHeatmap) renderHeatmap(dashHeatmap, entries, today, 14);

    if (dashUpcoming) {
      const upcomingExams = [...(exams || [])].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
      const pendingTasks = (tasks || []).filter((t) => !t.done).slice(0, 3);
      const items = [
        ...upcomingExams.map((ex) => {
          const diff = daysBetween(today, ex.date);
          const lbl = diff === 0 ? 'Today!' : diff === 1 ? '1 day' : diff > 0 ? `${diff}d left` : 'Passed';
          return el(
            'div',
            { class: 'exam-item' },
            el('div', {}, el('strong', {}, ex.title), el('p', { class: 'muted', style: 'font-size:0.78rem' }, `Exam · ${ex.date}`)),
            el('span', { class: 'exam-days' }, lbl)
          );
        }),
        ...pendingTasks.map((t) =>
          el(
            'div',
            { class: 'task-item' },
            el(
              'label',
              { class: 'task-left' },
              el('input', { type: 'checkbox', checked: t.done, onchange: () => state.toggleTask(t.id) }),
              el('span', { class: 'task-title' }, t.title)
            ),
            t.subject ? el('span', { class: 'muted', style: 'font-size:0.78rem' }, t.subject) : null
          )
        ),
      ];
      dashUpcoming.replaceChildren(
        ...(items.length ? items : [el('p', { class: 'muted' }, 'No upcoming exams or tasks. Add some in the Tasks tab!')])
      );
    }
  });
}
