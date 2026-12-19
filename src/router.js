import { config } from './config.js';
import { openEntryDrawer } from './ui/entryForm.js';

const VIEWS = ['dashboard', 'planner', 'focus', 'history', 'analytics', 'tasks', 'settings'];
const TITLES = {
  dashboard: 'Dashboard',
  planner: 'Weekly Planner',
  focus: 'Focus Room',
  history: 'History',
  analytics: 'Analytics',
  tasks: 'Tasks & Exams',
  settings: 'Settings',
};

let skeletonTimer = null;
let currentView = null;

function fromHash() {
  const name = location.hash.replace(/^#\/?/, '');
  if (name === 'add') return 'add';
  if (name === 'timetable') return 'planner';
  return VIEWS.includes(name) ? name : 'dashboard';
}

function show(view) {
  if (view === 'add') {
    if (!currentView) show('dashboard');
    openEntryDrawer();
    return;
  }

  const isFirst = currentView === null;
  const changed = currentView !== view;
  currentView = view;

  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = `${TITLES[view]} · ${config.appName}`;

  const skeleton = document.getElementById('view-skeleton');
  const sections = document.querySelectorAll('[data-view]');

  if (skeletonTimer) {
    clearTimeout(skeletonTimer);
    skeletonTimer = null;
  }

  if (isFirst || !changed || !skeleton) {
    if (skeleton) skeleton.hidden = true;
    sections.forEach((s) => {
      s.hidden = s.dataset.view !== view;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  sections.forEach((s) => {
    s.hidden = true;
  });
  skeleton.hidden = false;

  skeletonTimer = setTimeout(() => {
    skeleton.hidden = true;
    sections.forEach((s) => {
      s.hidden = s.dataset.view !== view;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 150);
}

export function navigate(view) {
  if (view === 'add') {
    openEntryDrawer();
    return;
  }
  const hash = `#/${view}`;
  if (location.hash !== hash) window.history.pushState(null, '', hash);
  show(view);
}

export function initRouter() {
  const sync = () => show(fromHash());
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);

  // Back to top button
  const topBtn = document.getElementById('back-top-btn');
  if (topBtn) {
    const toggleTop = () => {
      topBtn.classList.toggle('is-visible', window.scrollY > 240);
    };
    window.addEventListener('scroll', toggleTop, { passive: true });
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    toggleTop();
  }

  sync();
}
