// Everything you'd want to tweak without touching the logic lives here.

export const config = {
  appName: 'StudySprint',
  tagline: 'Smart Study Planner',
  defaultName: 'Student',

  storage: {
    entriesKey: 'studysprint.entries.v1',
    goalKey: 'studysprint.goal.v1',
    nameKey: 'studysprint.name.v1',
    profileKey: 'studysprint.profile.v1',
    themeKey: 'studysprint.theme.v1',
    timetableKey: 'studysprint.timetable.v1',
    examsKey: 'studysprint.exams.v1',
    tasksKey: 'studysprint.tasks.v1',
  },

  // Goal
  defaultWeeklyGoalHours: 10,
  maxWeeklyGoalHours: 100,

  // "This week" = today + the 6 days before it
  weekLengthDays: 7,

  // Alerts
  inactivityAlertDays: 3, // warn when a subject hasn't been touched for this many days
  maxInactivityAlerts: 3, // keep the alert box readable
  lowConfidenceBelow: 2.5, // average confidence under this triggers the revise nudge

  // Weakest subject: 'average' = lowest average confidence, 'lowest' = subject with the single lowest rating
  weakestSubjectMethod: 'average',

  // Dashboard
  recentSessionsShown: 5,
  donutMaxSlices: 5, // smaller subjects are grouped into "Other"
  trendDays: 14,

  // Form limits
  limits: {
    maxMinutesPerSession: 720,
    maxSubjectLength: 40,
    earliestDate: '2020-01-01',
  },
  allowFutureDates: false,

  confidence: {
    min: 1,
    max: 5,
    hint: '1 = lost, 5 = could teach it',
  },

  // Suggested in the subject box; anything typed is accepted
  defaultSubjects: ['Maths', 'Science', 'English', 'History', 'Computer Science'],

  // Onboarding presets by class/board
  classOptions: ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'College / University', 'Competitive Exam', 'Self-paced'],
  boardOptions: ['CBSE', 'ICSE / ISC', 'State Board', 'IB', 'IGCSE', 'University / Other'],
  subjectPresets: {
    'Class 9': ['Maths', 'Science', 'English', 'Social Science', 'Hindi / 2nd Lang', 'Computer'],
    'Class 10': ['Maths', 'Science', 'English', 'Social Science', 'Hindi / 2nd Lang', 'IT / Computer'],
    'Class 11': ['Physics', 'Chemistry', 'Maths', 'English', 'Computer Science', 'Biology', 'Economics', 'Accountancy'],
    'Class 12': ['Physics', 'Chemistry', 'Maths', 'English', 'Computer Science', 'Biology', 'Economics', 'Business Studies'],
    'College / University': ['Core Theory', 'Programming / Lab', 'Mathematics', 'Project Work', 'Electives'],
    'Competitive Exam': ['Quantitative Aptitude', 'Reasoning', 'Physics', 'Chemistry', 'Maths / Bio', 'Mock Tests'],
    'Self-paced': ['Maths', 'Science', 'English', 'History', 'Computer Science'],
  },
};
