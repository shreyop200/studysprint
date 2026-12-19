import { config } from './config.js';
import { createState } from './state.js';
import { initRouter } from './router.js';
import { initTheme } from './ui/theme.js';
import { initOnboarding } from './ui/onboarding.js';
import { initAlerts } from './ui/alertsPanel.js';
import { initDashboard } from './ui/dashboard.js';
import { initChart } from './ui/chart.js';
import { initCoach } from './ui/coachCard.js';
import { initRecent } from './ui/recent.js';
import { initEntryForm } from './ui/entryForm.js';
import { initHistory } from './ui/history.js';
import { initAnalytics } from './ui/analytics.js';
import { initFocus } from './ui/focus.js';
import { initTimetable } from './ui/timetable.js';
import { initTasksExams } from './ui/tasksExams.js';
import { initSettings } from './ui/settings.js';

const state = createState();

document.querySelector('#app-name').textContent = config.appName;
document.querySelector('#app-tagline').textContent = config.tagline;
document.querySelector('#today-label').textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

initTheme(state);
initOnboarding(state);
initAlerts(state);
initDashboard(state);
initChart(state);
initCoach(state);
initRecent(state);
initEntryForm(state);
initHistory(state);
initAnalytics(state);
initFocus(state);
initTimetable(state);
initTasksExams(state);
initSettings(state);
initRouter();
