# StudySprint

<p align="center">
  <img src="assets/favicon.svg" width="72" alt="StudySprint logo" />
</p>

<h1 align="center">StudySprint</h1>

<p align="center">
  <strong>Your personal academic workspace.</strong><br />
  Plan your week, build consistent study habits, focus with Pomodoro, and understand where your time is going.
</p>

<p align="center">
  <a href="https://studysprint-brown.vercel.app/"><strong>Live Demo</strong></a>
  ·
  <a href="https://github.com/shreyop200/studysprint"><strong>Source Code</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e?logo=javascript&logoColor=222" alt="JavaScript ES modules" />
  <img src="https://img.shields.io/badge/HTML5-Structure-e34f26?logo=html5&logoColor=fff" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-Styling-1572b6?logo=css3&logoColor=fff" alt="CSS3" />
  <img src="https://img.shields.io/badge/Storage-Browser_LocalStorage-64748b" alt="Browser local storage" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-000?logo=vercel&logoColor=fff" alt="Vercel" />
</p>

---

## Overview

StudySprint is a browser-based study planner and tracker designed to bring the everyday parts of studying into one workspace. It combines a weekly timetable, session logging, a distraction-reduced focus timer, task and exam tracking, and progress analytics.

Instead of only recording how long you studied, StudySprint also tracks your confidence in each subject. That information helps surface subjects that may need attention, while weekly goals and consistency statistics make progress easier to understand.

**No account required. No application backend.** Your profile and study data are stored locally in your browser.

## Screenshots

<p align="center">
  <img src="docs/dashboard.png" alt="StudySprint dashboard showing study statistics, weekly goal progress, subject breakdown and recent activity" width="100%" />
  <em>Dashboard · Your study activity at a glance</em>
</p>

<p align="center">
  <img src="docs/analytics.png" alt="StudySprint analytics showing study trends, subject summaries and activity history" width="100%" />
  <em>Analytics · Understand your study patterns</em>
</p>

<p align="center">
  <img src="docs/combined-image.png" alt="StudySprint Personalized Onboarding" width="420" />
  <br />
  <em>Onboarding · Personalized Onboarding for each user</em>
</p>

## Features

### 📊 Dashboard

A live overview of your study activity and goals.

- Study time logged today and over the last seven days.
- Comparison with the previous seven-day period.
- Weekly goal progress with remaining hours.
- Study streak, XP, and level indicators.
- Subject-wise study-time breakdown with donut and pie chart views.
- Weakest-subject indicator based on recorded confidence.
- Recent sessions, consistency heatmap, and upcoming tasks or exams.
- Quick logging directly from the dashboard.

### 🗓️ Weekly Planner

Build a repeatable weekly study routine.

- Schedule colour-coded blocks across all seven days.
- Set a subject, start time, end time, and activity type.
- Organise blocks as Study, Lecture, Revision, or Practice.
- Launch a focus session directly from a timetable block.
- Open the session logger with the block's subject and duration pre-filled.
- Switch between days using the mobile-friendly day selector.

### ⏱️ Focus Room

A dedicated space for timed study sessions.

- Preset durations for 25-minute focus, 50-minute deep work, short breaks, and long breaks.
- Set a custom timer from 1 to 180 minutes.
- Choose the subject being studied.
- Start, pause, resume, reset, or finish a session manually.
- Enter browser fullscreen for a more focused workspace.
- Receive an audio cue when a timer completes.
- Rate confidence from 1 to 5 and save completed focus time to Study History.

### 📝 Study History

Keep a searchable record of your sessions.

- View sessions in newest-first order.
- Edit or delete existing entries.
- Filter by subject and date range.
- Search sessions by subject name.
- See the number of matching sessions and their combined study time.

### 📈 Analytics

Turn logged sessions into useful progress signals.

- Daily study-time trend with selectable time ranges.
- Daily activity bars and a study-goal reference line.
- Study-time breakdown by subject.
- Average confidence and session count per subject.
- Best study day and best rolling seven-day period.
- Longest study streak and total sessions.
- 16-week activity heatmap.
- XP milestones and level progress.

### ✅ Tasks & Exams

Keep academic deadlines alongside your study plan.

- Add assignments, revision tasks, and other checklist items.
- Optionally associate tasks with a subject and due date.
- Mark tasks complete or delete them.
- Add upcoming exams with their dates.
- See countdown labels such as Today, Tomorrow, or days remaining.
- View upcoming items from the dashboard.

### 🧠 Study Coach & Smart Alerts

StudySprint includes a lightweight, rule-based study coach. It is **not an AI or language-model integration**.

- Highlights subjects that have not been studied for three or more days.
- Reports the remaining time needed to reach the weekly goal.
- Flags subjects with a low average confidence rating.
- Suggests what to study next using your recorded sessions.

### 🎨 Personalisation & Data

- First-launch onboarding for name, class, board, subjects, and weekly goal.
- Subject suggestions for different school levels and study paths.
- Dark and light themes.
- Sample study data for exploring the dashboard and analytics.
- Export your profile and study data as a JSON backup.
- Clear locally saved data from Settings.

## How StudySprint Works

1. **Set up your workspace.** Enter your name, education level, board, subjects, and weekly study target.
2. **Plan your week.** Add timetable blocks for the subjects and activities you want to work on.
3. **Start a focus session.** Use a preset or custom timer, or launch Focus Room from a planner block.
4. **Log your work.** Save the subject, date, minutes studied, and confidence rating.
5. **Review and adjust.** Use your dashboard, alerts, history, and analytics to decide what needs attention next.

## Getting Started

### Requirements

- Node.js 18 or later for running the included test command.
- A modern browser with JavaScript enabled.
- npm, which is included with Node.js.

There are no application runtime dependencies to install.

### Run locally

Clone the repository:

```bash
git clone https://github.com/shreyop200/studysprint.git
cd studysprint
```

Start a local static server:

```bash
npx serve .
```

Open the local URL printed by the server.

You can also use Python's built-in HTTP server:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

> **Important:** Do not open `index.html` directly using a `file://` URL. StudySprint uses JavaScript ES modules and browser storage; run it through a local HTTP server instead.

## Tests

StudySprint includes automated tests for its core logic, including date handling, input validation, weekly calculations, confidence-based subject ranking, alerts, filtering, sorting, and study streaks.

Run them with:

```bash
npm test
```

The tests use Node.js's built-in test runner. No test framework installation is needed.

## Project Structure

```text
studysprint/
├── assets/
│   └── favicon.svg
├── docs/
│   ├── analytics.png
│   ├── dashboard.png
│   └── mobile.png
├── src/
│   ├── ui/
│   │   ├── analytics.js
│   │   ├── chart.js
│   │   ├── dashboard.js
│   │   ├── entryForm.js
│   │   ├── focus.js
│   │   ├── history.js
│   │   ├── onboarding.js
│   │   ├── settings.js
│   │   ├── tasksExams.js
│   │   ├── theme.js
│   │   └── timetable.js
│   ├── styles/
│   │   ├── base.css
│   │   ├── components.css
│   │   └── layout.css
│   ├── alerts.js
│   ├── coach.js
│   ├── config.js
│   ├── dates.js
│   ├── filters.js
│   ├── gamification.js
│   ├── main.js
│   ├── router.js
│   ├── sample.js
│   ├── state.js
│   ├── stats.js
│   ├── storage.js
│   └── validation.js
├── tests/
│   └── logic.test.js
├── index.html
├── package.json
├── package-lock.json
└── vercel.json
```

### Architecture

StudySprint is built with vanilla HTML, CSS, and JavaScript using native ES modules. It does not use a frontend framework or a build pipeline.

| Area | Responsibility |
|---|---|
| `src/main.js` | Initialises application modules |
| `src/state.js` | Central application state and state-changing actions |
| `src/storage.js` | Reads and writes browser-local data |
| `src/validation.js` | Validates study entries and weekly goals |
| `src/stats.js` | Calculates study totals, streaks, subject summaries, and progress |
| `src/alerts.js` | Builds rule-based study reminders |
| `src/coach.js` | Generates rule-based study suggestions |
| `src/gamification.js` | Calculates XP, levels, milestones, records, and heatmap activity |
| `src/router.js` | Handles hash-based navigation between views |
| `src/ui/` | Screen rendering and user interactions |
| `src/styles/` | Design tokens, layout, and component styling |
| `tests/logic.test.js` | Automated tests for core application logic |

## Data & Privacy

StudySprint is designed to work without an account or application server.

- Study sessions, profile details, goals, timetable blocks, tasks, exams, and theme preferences are saved in your browser's `localStorage`.
- The application does not require a backend, database account, or API key.
- Your saved data is tied to the browser and origin where you use StudySprint. It does not automatically sync between devices or browsers.
- Clearing browser site data can remove your StudySprint data.
- Use **Settings → Export JSON** to download a backup before clearing browser data or moving to another device.

The page loads the Plus Jakarta Sans font from Google Fonts. Apart from that external font request, the study-tracking features run locally in the browser.

## Deployment

The repository includes a `vercel.json` configuration and can be deployed as a static site.

1. Import this repository into [Vercel](https://vercel.com/).
2. Select **Other** as the framework preset if prompted.
3. Leave the build command and output directory empty.
4. Deploy the project.

The live project is available at **[studysprint-brown.vercel.app](https://studysprint-brown.vercel.app/)**.

## Configuration

Most study-tracking defaults can be adjusted in `src/config.js`, including:

- Default weekly goal and maximum allowed goal.
- Inactivity alert threshold and maximum number of alerts.
- Low-confidence threshold.
- Weakest-subject calculation method.
- Recent-session count and chart settings.
- Entry limits, supported confidence range, and earliest accepted date.
- Default subjects and onboarding presets.

The default weekly reporting window is the last seven days, including today.

## Built With

- **HTML5** — application structure.
- **CSS3** — responsive layouts, themes, and interface styling.
- **Vanilla JavaScript (ES modules)** — application logic and interactions.
- **Browser LocalStorage** — persistent, account-free data storage.
- **Node.js test runner** — automated logic tests.
- **Vercel** — static deployment.
- **Plus Jakarta Sans** — interface typography, loaded from Google Fonts.

## Contributing

Suggestions and bug reports are welcome. If you want to contribute:

1. Fork the repository.
2. Create a branch for your change.
3. Keep the application dependency-light and compatible with the existing vanilla JavaScript architecture.
4. Run `npm test` before submitting.
5. Open a pull request describing the change.

## License

No license file is currently included in this repository. Unless a license is added, the source remains under the default copyright terms and should not be assumed to be open for unrestricted reuse.

---

<p align="center">
  Made with care for students who want to study with more structure and less guesswork.
</p>
