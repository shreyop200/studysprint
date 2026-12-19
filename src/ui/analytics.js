import { config } from '../config.js';
import { todayISO, formatDate, formatMinutes, hoursShort } from '../dates.js';
import { dailyMinutes, subjectSummary, currentStreak } from '../stats.js';
import { computeXP, personalRecords, computeMilestones } from '../gamification.js';
import { renderHeatmap } from './dashboard.js';
import { $, el } from './dom.js';

const dayLabel = (iso) => String(Number(iso.slice(8)));

function renderLineGraph(container, days, goalHours, today) {
  const w = 680;
  const h = 210;
  const padL = 38;
  const padR = 14;
  const padT = 18;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const targetMins = (goalHours * 60) / 7;
  const maxMins = Math.max(60, targetMins * 1.15, ...days.map((d) => d.minutes));

  const xAt = (i) => (days.length === 1 ? padL + plotW / 2 : padL + (i / (days.length - 1)) * plotW);
  const yAt = (m) => padT + plotH - (m / maxMins) * plotH;

  const pts = days.map((d, i) => ({ x: xAt(i), y: yAt(d.minutes), d }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const gridTicks = [0, 0.5, 1]
    .map((frac) => {
      const val = Math.round(maxMins * frac);
      const y = yAt(val);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" class="line-grid"/>
      <text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="line-axis-text">${hoursShort(val)}</text>`;
    })
    .join('');

  const targetY = yAt(targetMins);
  const targetLine = `<line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${w - padR}" y2="${targetY.toFixed(1)}" stroke="var(--good)" stroke-width="1.3" stroke-dasharray="5 4" opacity="0.85"/>`;

  const step = days.length > 18 ? 4 : days.length > 10 ? 2 : 1;
  const xLabels = pts
    .filter((_, i) => i % step === 0 || i === pts.length - 1)
    .map((p) => `<text x="${p.x.toFixed(1)}" y="${h - 6}" text-anchor="middle" class="line-axis-text">${dayLabel(p.d.date)}</text>`)
    .join('');

  const dots = pts
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--card-solid)" stroke="var(--accent-text)" stroke-width="2.2" class="line-dot"
          data-tip="${formatDate(p.d.date, today)}: ${formatMinutes(p.d.minutes)}" data-px="${((p.x / w) * 100).toFixed(1)}" data-py="${((p.y / h) * 100).toFixed(1)}"/>`
    )
    .join('');

  container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="line-svg" role="img" aria-label="Daily study minutes line graph">
    <defs>
      <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.02"/>
      </linearGradient>
      <linearGradient id="lineStrokeGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#60a5fa"/>
        <stop offset="100%" stop-color="#a78bfa"/>
      </linearGradient>
    </defs>
    ${gridTicks}
    ${targetLine}
    <path d="${areaPath}" fill="url(#lineAreaGrad)"/>
    <path d="${linePath}" fill="none" stroke="url(#lineStrokeGrad)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    ${xLabels}
    ${dots}
  </svg>`;

  const tip = el('div', { class: 'chart-tooltip', hidden: true });
  container.append(tip);

  container.querySelectorAll('.line-dot').forEach((dot) => {
    dot.addEventListener('mouseenter', () => {
      tip.textContent = dot.getAttribute('data-tip');
      tip.style.left = `${dot.getAttribute('data-px')}%`;
      tip.style.top = `${dot.getAttribute('data-py')}%`;
      tip.hidden = false;
    });
    dot.addEventListener('mouseleave', () => {
      tip.hidden = true;
    });
  });
}

export function initAnalytics(state) {
  const lineChart = $('#line-chart');
  const lineAvg = $('#line-avg');
  const trendTitle = $('#trend-title');
  const trend = $('#trend');
  const trendNote = $('#trend-note');
  const table = $('#subject-table');
  const recordsRoot = $('#personal-records');
  const heatmapRoot = $('#analytics-heatmap');
  const milestonesRoot = $('#milestones-list');
  const rangeBtns = document.querySelectorAll('[data-trend-days]');

  rangeBtns.forEach((btn) => {
    btn.addEventListener('click', () => state.setAnalyticsRange(Number(btn.dataset.trendDays)));
  });

  state.subscribe(({ entries, goal, analyticsRange }) => {
    const today = todayISO();
    const numDays = analyticsRange || config.trendDays;

    rangeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.trendDays) === numDays));
    });
    if (trendTitle) trendTitle.textContent = `Daily study bars, last ${numDays} days`;

    const days = dailyMinutes(entries, numDays, today);
    const totalMins = days.reduce((s, d) => s + d.minutes, 0);
    if (lineAvg) lineAvg.textContent = `Avg ${formatMinutes(Math.round(totalMins / numDays))}/day · Green dashed = daily goal`;

    if (lineChart) renderLineGraph(lineChart, days, goal, today);

    const peak = days.reduce((a, b) => (b.minutes > a.minutes ? b : a), days[0]);
    const scale = Math.max(peak.minutes, 1);

    trend.style.gridTemplateColumns = `repeat(${numDays}, minmax(0, 1fr))`;
    trend.replaceChildren(
      ...days.map((d) =>
        el(
          'li',
          {
            class: d.date === today ? 'col is-today' : 'col',
            title: `${formatDate(d.date, today)}: ${formatMinutes(d.minutes)}`,
            'aria-label': `${formatDate(d.date, today)}: ${d.minutes} minutes`,
          },
          el('span', { class: 'col-track' }, el('span', { class: 'col-bar', style: `height:${(d.minutes / scale) * 100}%` })),
          el('span', { class: 'col-label' }, numDays > 18 && Number(dayLabel(d.date)) % 2 === 1 ? '' : dayLabel(d.date))
        )
      )
    );
    trendNote.textContent = peak.minutes
      ? `Busiest day: ${formatDate(peak.date, today)}, ${formatMinutes(peak.minutes)}.`
      : `Nothing logged in the last ${numDays} days.`;

    // Personal records
    if (recordsRoot) {
      const rec = personalRecords(entries);
      recordsRoot.replaceChildren(
        el(
          'div',
          { class: 'record-row' },
          el('div', {}, el('strong', {}, 'Best day'), el('p', { class: 'muted', style: 'font-size:0.78rem' }, rec.bestDay ? formatDate(rec.bestDay.date, today) : 'No sessions yet')),
          el('strong', {}, rec.bestDay ? formatMinutes(rec.bestDay.minutes) : '—')
        ),
        el(
          'div',
          { class: 'record-row' },
          el('div', {}, el('strong', {}, 'Best 7-day stretch'), el('p', { class: 'muted', style: 'font-size:0.78rem' }, rec.bestWeek ? `Ending ${formatDate(rec.bestWeek.endDate, today)}` : 'No sessions yet')),
          el('strong', {}, rec.bestWeek ? hoursShort(rec.bestWeek.minutes) : '—')
        ),
        el(
          'div',
          { class: 'record-row' },
          el('div', {}, el('strong', {}, 'Longest streak'), el('p', { class: 'muted', style: 'font-size:0.78rem' }, 'Consecutive study days')),
          el('strong', {}, `${rec.longestStreak} ${rec.longestStreak === 1 ? 'day' : 'days'}`)
        ),
        el(
          'div',
          { class: 'record-row' },
          el('div', {}, el('strong', {}, 'Total sessions logged'), el('p', { class: 'muted', style: 'font-size:0.78rem' }, 'All time')),
          el('strong', {}, String(rec.totalSessions))
        )
      );
    }

    // Activity calendar heatmap
    if (heatmapRoot) renderHeatmap(heatmapRoot, entries, today, 16);

    // XP & Milestones
    if (milestonesRoot) {
      const streak = currentStreak(entries, today);
      const xp = computeXP(entries, streak);
      const miles = computeMilestones(entries, streak, xp.level);
      milestonesRoot.replaceChildren(
        ...miles.map((m) =>
          el(
            'div',
            {},
            el('div', { class: 'milestone-head' }, el('span', {}, m.label), el('span', { class: 'muted' }, `${m.pct}%`)),
            el('div', { class: 'progress', style: 'height:8px' }, el('div', { class: `progress-fill${m.pct >= 100 ? ' is-done' : ''}`, style: `width:${m.pct}%` })),
            el('p', { class: 'muted', style: 'font-size:0.78rem;margin-top:0.25rem' }, m.note)
          )
        )
      );
    }

    const rows = subjectSummary(entries);
    if (!rows.length) {
      table.replaceChildren(el('li', { class: 'empty-line' }, 'No sessions yet.'));
      return;
    }
    const top = rows[0].minutes;
    table.replaceChildren(
      ...rows.map((r) =>
        el(
          'li',
          { class: 'srow' },
          el('span', { class: 'srow-name' }, r.subject),
          el('span', { class: 'bar-track', 'aria-hidden': 'true' }, el('span', { class: 'bar-fill', style: `width:${Math.max(3, (r.minutes / top) * 100)}%` })),
          el('span', { class: 'srow-time' }, formatMinutes(r.minutes)),
          el('span', { class: 'srow-meta' }, `${r.sessions} ${r.sessions === 1 ? 'session' : 'sessions'} · avg ${Number(r.average.toFixed(1))}/5`)
        )
      )
    );
  });
}
