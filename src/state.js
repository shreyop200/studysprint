import { config } from './config.js';
import {
  loadEntries,
  saveEntries,
  loadGoal,
  saveGoal,
  loadName,
  saveName,
  loadProfile,
  saveProfile,
  loadTheme,
  saveTheme,
  loadTimetable,
  saveTimetable,
  loadExams,
  saveExams,
  loadTasks,
  saveTasks,
  newId,
} from './storage.js';
import { emptyFilters } from './filters.js';

// Reuse the casing of a subject that already exists, so "science" and "Science" stay one subject.
function canonicalSubject(name, entries, profileSubjects = []) {
  const known = [...entries.map((e) => e.subject), ...profileSubjects, ...config.defaultSubjects];
  return known.find((s) => s.toLowerCase() === name.toLowerCase()) ?? name;
}

export function createState() {
  const state = {
    entries: loadEntries(),
    goal: loadGoal(),
    name: loadName(),
    profile: loadProfile(),
    theme: loadTheme(),
    timetable: loadTimetable(),
    exams: loadExams(),
    tasks: loadTasks(),
    filters: emptyFilters(),
    editingId: null,
    chartRange: 'week',
    chartType: 'donut',
    analyticsRange: 14,
  };
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn(state));

  const commitEntries = () => {
    saveEntries(state.entries);
    notify();
  };

  return {
    get: () => state,

    subscribe(fn) {
      listeners.add(fn);
      fn(state);
    },

    addEntry(value) {
      const subject = canonicalSubject(value.subject, state.entries, state.profile.subjects);
      state.entries = [...state.entries, { ...value, subject, id: newId(), createdAt: Date.now() }];
      commitEntries();
    },

    addMany(values) {
      const made = values.map((v) => ({ ...v, id: newId() }));
      state.entries = [...state.entries, ...made];
      commitEntries();
    },

    updateEntry(id, value) {
      const others = state.entries.filter((e) => e.id !== id);
      const subject = canonicalSubject(value.subject, others, state.profile.subjects);
      state.entries = state.entries.map((e) => (e.id === id ? { ...e, ...value, subject } : e));
      state.editingId = null;
      commitEntries();
    },

    removeEntry(id) {
      state.entries = state.entries.filter((e) => e.id !== id);
      if (state.editingId === id) state.editingId = null;
      commitEntries();
    },

    clearAll() {
      state.entries = [];
      state.goal = config.defaultWeeklyGoalHours;
      state.name = config.defaultName;
      state.timetable = [];
      state.exams = [];
      state.tasks = [];
      state.profile = {
        onboarded: false,
        studentClass: '',
        board: '',
        subjects: [...config.defaultSubjects],
      };
      saveName(state.name);
      saveProfile(state.profile);
      saveTimetable(state.timetable);
      saveExams(state.exams);
      saveTasks(state.tasks);
      state.editingId = null;
      saveGoal(state.goal);
      commitEntries();
    },

    setGoal(hours) {
      state.goal = hours;
      saveGoal(hours);
      notify();
    },

    setName(name) {
      state.name = name;
      saveName(name);
      notify();
    },

    setProfile(patch) {
      state.profile = { ...state.profile, ...patch };
      saveProfile(state.profile);
      notify();
    },

    completeOnboarding({ name, studentClass, board, subjects, goal }) {
      if (name) {
        state.name = name;
        saveName(name);
      }
      if (Number.isFinite(goal) && goal > 0) {
        state.goal = goal;
        saveGoal(goal);
      }
      state.profile = {
        onboarded: true,
        studentClass: studentClass || '',
        board: board || '',
        subjects: subjects?.length ? subjects : [...config.defaultSubjects],
      };
      saveProfile(state.profile);
      notify();
    },

    setTheme(theme) {
      state.theme = theme === 'light' ? 'light' : 'dark';
      saveTheme(state.theme);
      notify();
    },

    toggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveTheme(state.theme);
      notify();
    },

    addTimetableSlot(slot) {
      const subject = canonicalSubject(slot.subject, state.entries, state.profile.subjects);
      state.timetable = [...state.timetable, { ...slot, subject, id: newId() }];
      saveTimetable(state.timetable);
      notify();
    },

    removeTimetableSlot(id) {
      state.timetable = state.timetable.filter((s) => s.id !== id);
      saveTimetable(state.timetable);
      notify();
    },

    addExam(exam) {
      state.exams = [...state.exams, { ...exam, id: newId() }];
      saveExams(state.exams);
      notify();
    },

    removeExam(id) {
      state.exams = state.exams.filter((e) => e.id !== id);
      saveExams(state.exams);
      notify();
    },

    addTask(task) {
      const subject = task.subject ? canonicalSubject(task.subject, state.entries, state.profile.subjects) : '';
      state.tasks = [...state.tasks, { ...task, subject, done: false, id: newId(), createdAt: Date.now() }];
      saveTasks(state.tasks);
      notify();
    },

    toggleTask(id) {
      state.tasks = state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      saveTasks(state.tasks);
      notify();
    },

    removeTask(id) {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveTasks(state.tasks);
      notify();
    },

    setFilters(patch) {
      state.filters = { ...state.filters, ...patch };
      notify();
    },

    clearFilters() {
      state.filters = emptyFilters();
      notify();
    },

    startEdit(id) {
      state.editingId = id;
      notify();
    },

    cancelEdit() {
      state.editingId = null;
      notify();
    },

    setChartRange(range) {
      state.chartRange = range;
      notify();
    },

    setChartType(type) {
      state.chartType = type === 'pie' ? 'pie' : 'donut';
      notify();
    },

    setAnalyticsRange(days) {
      state.analyticsRange = days;
      notify();
    },
  };
}
