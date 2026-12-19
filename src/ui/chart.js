import { config } from '../config.js';
import { todayISO, hoursShort } from '../dates.js';
import { minutesBySubject } from '../stats.js';
import { $, el } from './dom.js';

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SLICE_COLORS = [
  ['#60a5fa', '#2563eb'],
  ['#a78bfa', '#7c3aed'],
  ['#34d399', '#059669'],
  ['#fbbf24', '#d97706'],
  ['#f472b6', '#db2777'],
];

function toSlices(rows) {
  const max = config.donutMaxSlices;
  if (rows.length <= max) return rows;
  const head = rows.slice(0, max - 1);
  const rest = rows.slice(max - 1).reduce((sum, r) => sum + r.minutes, 0);
  return [...head, { subject: 'Other', minutes: rest }];
}

function gradientDefs() {
  return `<defs>${SLICE_COLORS.map(
    ([a, b], i) =>
      `<linearGradient id="sg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></linearGradient>`
  ).join('')}</defs>`;
}

function donutSvg(slices, total) {
  const gap = slices.length > 1 ? 1.8 : 0;
  let offset = 0;
  const arcs = slices
    .map((s, i) => {
      const len = (s.minutes / total) * CIRCUMFERENCE;
      const pct = Math.round((s.minutes / total) * 100);
      const arc = `<circle cx="60" cy="60" r="${RADIUS}" fill="none" stroke-width="15"
        stroke="url(#sg${i})" stroke-dasharray="${Math.max(len - gap, 0.1).toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 60 60)"
        data-slice-label="${s.subject}: ${hoursShort(s.minutes)} (${pct}%)" style="cursor:pointer;transition:opacity 0.15s ease"/>`;
      offset += len;
      return arc;
    })
    .join('');
  return `<svg viewBox="0 0 120 120" class="donut" aria-hidden="true">${gradientDefs()}
    <circle cx="60" cy="60" r="${RADIUS}" fill="none" stroke-width="15" class="donut-track"/>${arcs}</svg>`;
}

function pieSvg(slices, total) {
  if (slices.length === 1) {
    const s = slices[0];
    return `<svg viewBox="0 0 120 120" class="donut" aria-hidden="true">${gradientDefs()}
      <circle cx="60" cy="60" r="52" fill="url(#sg0)" data-slice-label="${s.subject}: ${hoursShort(s.minutes)} (100%)"/></svg>`;
  }
  let angle = -Math.PI / 2;
  const cx = 60;
  const cy = 60;
  const r = 52;
  const paths = slices
    .map((s, i) => {
      const frac = s.minutes / total;
      const next = angle + frac * Math.PI * 2;
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const x2 = cx + r * Math.cos(next);
      const y2 = cy + r * Math.sin(next);
      const large = frac > 0.5 ? 1 : 0;
      const pct = Math.round(frac * 100);
      angle = next;
      return `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)} Z"
        fill="url(#sg${i})" stroke="var(--card-solid)" stroke-width="1.5"
        data-slice-label="${s.subject}: ${hoursShort(s.minutes)} (${pct}%)" style="cursor:pointer"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 120 120" class="donut" aria-hidden="true">${gradientDefs()}${paths}</svg>`;
}

export function initChart(state) {
  const root = $('#donut');
  const rangeBtns = document.querySelectorAll('[data-range]');
  const typeBtns = document.querySelectorAll('[data-chart-type]');

  rangeBtns.forEach((btn) => btn.addEventListener('click', () => state.setChartRange(btn.dataset.range)));
  typeBtns.forEach((btn) => btn.addEventListener('click', () => state.setChartType(btn.dataset.chartType)));

  state.subscribe(({ entries, chartRange, chartType }) => {
    rangeBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.range === chartRange)));
    typeBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.chartType === chartType)));

    const week = chartRange === 'week';
    const rows = minutesBySubject(entries, { days: week ? config.weekLengthDays : null, today: todayISO() });
    const total = rows.reduce((sum, r) => sum + r.minutes, 0);

    if (!total) {
      root.replaceChildren(
        el('p', { class: 'empty-line' }, week ? 'Nothing logged in the last 7 days.' : 'No sessions yet.')
      );
      return;
    }

    const slices = toSlices(rows);
    const box = el('div', { class: 'donut-box' });
    box.innerHTML = chartType === 'pie' ? pieSvg(slices, total) : donutSvg(slices, total);

    const tip = el('div', { class: 'chart-tooltip', hidden: true });
    box.append(tip);

    if (chartType !== 'pie') {
      box.append(
        el('div', { class: 'donut-center' }, el('strong', {}, hoursShort(total)), el('span', {}, week ? 'last 7 days' : 'all time'))
      );
    }

    box.querySelectorAll('[data-slice-label]').forEach((node) => {
      node.addEventListener('mouseenter', () => {
        tip.textContent = node.getAttribute('data-slice-label');
        tip.style.left = '50%';
        tip.style.top = '8px';
        tip.hidden = false;
      });
      node.addEventListener('mouseleave', () => {
        tip.hidden = true;
      });
    });

    const legend = el(
      'ul',
      { class: 'legend' },
      ...slices.map((s, i) =>
        el(
          'li',
          {},
          el('span', { class: 'swatch', style: `background:var(--c${i})` }),
          el('span', { class: 'legend-name' }, s.subject),
          el('span', { class: 'legend-hours' }, hoursShort(s.minutes)),
          el('span', { class: 'legend-pct' }, `${Math.round((s.minutes / total) * 100)}%`)
        )
      )
    );

    root.replaceChildren(box, legend);
  });
}
