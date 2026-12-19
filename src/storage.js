import { config } from './config.js';
import { isValidISO } from './dates.js';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // private mode or quota; the app keeps working from memory
  }
}

function looksLikeEntry(e) {
  return (
    e &&
    typeof e.id === 'string' &&
    isValidISO(e.date) &&
    typeof e.subject === 'string' &&
    e.subject.trim() !== '' &&
    Number.isFinite(e.minutes) &&
    e.minutes > 0 &&
    Number.isInteger(e.confidence) &&
    e.confidence >= 1 &&
    e.confidence <= 5
  );
}

export function loadEntries() {
  const data = read(config.storage.entriesKey, []);
  return Array.isArray(data) ? data.filter(looksLikeEntry) : [];
}

export const saveEntries = (entries) => write(config.storage.entriesKey, entries);

export function loadGoal() {
  const goal = read(config.storage.goalKey, null);
  return Number.isFinite(goal) && goal > 0 ? goal : config.defaultWeeklyGoalHours;
}

export const saveGoal = (hours) => write(config.storage.goalKey, hours);

export function newId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function loadName() {
  const name = read(config.storage.nameKey, null);
  return typeof name === 'string' && name.trim() ? name : config.defaultName;
}

export const saveName = (name) => write(config.storage.nameKey, name);

export function loadProfile() {
  const raw = read(config.storage.profileKey, null);
  if (!raw || typeof raw !== 'object') {
    return {
      onboarded: false,
      studentClass: '',
      board: '',
      subjects: [...config.defaultSubjects],
    };
  }
  return {
    onboarded: Boolean(raw.onboarded),
    studentClass: typeof raw.studentClass === 'string' ? raw.studentClass : '',
    board: typeof raw.board === 'string' ? raw.board : '',
    subjects: Array.isArray(raw.subjects) && raw.subjects.length
      ? raw.subjects.filter((s) => typeof s === 'string' && s.trim())
      : [...config.defaultSubjects],
  };
}

export const saveProfile = (profile) => write(config.storage.profileKey, profile);

export function loadTheme() {
  const theme = read(config.storage.themeKey, null);
  return theme === 'light' || theme === 'dark' ? theme : 'dark';
}

export const saveTheme = (theme) => write(config.storage.themeKey, theme);

export function loadTimetable() {
  const data = read(config.storage.timetableKey, []);
  return Array.isArray(data)
    ? data.filter((s) => s && typeof s.id === 'string' && typeof s.day === 'string' && typeof s.subject === 'string')
    : [];
}

export const saveTimetable = (slots) => write(config.storage.timetableKey, slots);

export function loadExams() {
  const data = read(config.storage.examsKey, []);
  return Array.isArray(data)
    ? data.filter((e) => e && typeof e.id === 'string' && typeof e.title === 'string' && isValidISO(e.date))
    : [];
}

export const saveExams = (exams) => write(config.storage.examsKey, exams);

export function loadTasks() {
  const data = read(config.storage.tasksKey, []);
  return Array.isArray(data)
    ? data.filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string')
    : [];
}

export const saveTasks = (tasks) => write(config.storage.tasksKey, tasks);
