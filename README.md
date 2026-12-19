# StudySprint

A personal study tracker that runs entirely in the browser. Log what you studied, see which subjects you've been ignoring, and keep an eye on a weekly hours goal. No login, no server; data lives in `localStorage`.

Built for IAIB 2026 (Smart Study Planner problem statement).

## Pages

One page app with a sidebar (a bottom bar on phones). Pages switch with the URL hash, so Vercel needs no routing rules.

| Page | What it has |
|---|---|
| Dashboard | Last 7 days with change vs the previous 7, weekly goal %, days studied, streak, subject donut, weakest subject, smart alerts, goal card, recent sessions, study coach |
| Add log | The session form with validation |
| History | All sessions, newest first, with search, subject filter and date range |
| Analytics | Daily study time for 14 days and a per-subject breakdown |
| Settings | Display name, load sample data, delete all data |

## Features

The six required features:

1. **Add an entry**: date, subject, minutes, confidence (1 to 5). Blank fields, zero or negative minutes, decimals, impossible or future dates, and out-of-range ratings are rejected with a message next to the field.
2. **Saved history**: all sessions, newest first, kept in `localStorage` so they survive refresh and reopening.
3. **Edit and delete**: available in History and in the dashboard's recent sessions. Totals, chart, progress and alerts redraw immediately.
4. **Filter and search**: by subject, by date range, and by a search box.
5. **Goal and dashboard**: weekly hours goal (Your goal card, "Change"), hours in the last 7 days, subject donut, weakest subject, progress bar.
6. **Smart alerts**:
   - "You haven't studied Science for 3 days. Time to revise it!" appears for any subject idle for 3 or more days and goes away once a recent session is logged.
   - "You're 7 hours short of this week's target." is calculated from the current week's total.
   - A low-confidence nudge when a subject's average rating is under 2.5.

"This week" means the last 7 days: today and the 6 days before it.

**Weakest subject:** the subject with the lowest average confidence (ties go to the one with less time spent). Set `weakestSubjectMethod: 'lowest'` in the config to use the single lowest rating instead.

**Study coach (bonus):** rule-based, not a language model. It reads your own log and suggests the subject that has been idle longest (or your lowest-confidence one), plus how many hours remain this week. "Plan my next session" opens the form with that subject filled in.

**Streak (bonus):** consecutive days with at least one session. If nothing is logged yet today, yesterday keeps the streak alive.

## Project structure

```
index.html
vercel.json
src/
  config.js        goal default, alert thresholds, chart limits, subject list, storage keys
  main.js          wires everything together
  router.js        hash routing between pages
  state.js         app state and actions
  storage.js       localStorage read/write
  dates.js         date helpers (local YYYY-MM-DD strings)
  validation.js    entry and goal validation
  stats.js         totals, streak, weakest subject, weekly progress, daily series
  alerts.js        builds the alert messages
  coach.js         study coach suggestions
  filters.js       filtering and sorting
  sample.js        sample data
  ui/              one file per screen area (form, history, recent, dashboard, chart, analytics, settings, alerts, coach)
  styles/          base (tokens), layout (shell and grids), components
tests/logic.test.js
```

## Changing things

Most tweaks only need `src/config.js`: the default weekly goal, how many idle days trigger the revise alert, the suggested subjects, the max minutes per session, and so on.

## Run locally

No build step, but the app uses ES modules, so it has to be served over http. Double-clicking `index.html` (a `file://` address) will not work: the scripts are blocked, the form falls back to a plain page reload and the address fills up with `?date=...`. The page shows a warning when that happens.

```
npx serve .
```

Open the printed address (or `python3 -m http.server` and open `http://localhost:8000`). Tests (pure logic, Node 18+):

```
npm test
```

## Deploy to Vercel

1. Push this folder to a public GitHub repo.
2. In Vercel, choose **Add New → Project**, import the repo.
3. Framework preset: **Other**. Leave build command and output directory empty.
4. Deploy. Check the link in a private window.

Or with the CLI: `npx vercel --prod`.

## Tools used

- Claude (Anthropic AI assistant) for generating and reviewing code
- Vanilla HTML, CSS and JavaScript (ES modules), no frameworks or libraries
- DM Sans and DM Serif Display via Google Fonts
- Node's built-in test runner for the logic tests
- Vercel for hosting

All data in the sample set is fictional. No secrets or keys are used in this repo.
