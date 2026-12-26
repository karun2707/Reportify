// Pure view-model builder for the student dashboard. Takes the raw records the
// data layer returns (student, courses, performances, notifications, GPA) and
// derives everything the screen shows, so the screen itself stays presentational.
// CommonJS + no React Native imports, so it runs in the plain Node jest runner.

const { GRADE_FIELDS } = require('./gpa');

const ASSESSMENT_GROUPS = [
  { key: 'cats', label: 'Continuous Assessments', fields: ['cat1', 'cat2', 'cat3'] },
  { key: 'assignments', label: 'Assignments', fields: ['assignment1', 'assignment2'] },
  { key: 'quizzes', label: 'Quizzes', fields: ['quiz1', 'quiz2'] },
];

const LOW_SCORE_THRESHOLD = 75;
const LOW_ATTENDANCE_THRESHOLD = 75;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);

const mean = (values) => {
  const nums = values.filter(isNum);
  if (nums.length === 0) return null;
  return nums.reduce((s, n) => s + n, 0) / nums.length;
};

const round = (v, digits = 0) => {
  if (!isNum(v)) return null;
  const f = 10 ** digits;
  return Math.round(v * f) / f;
};

const letterGrade = (score) => {
  if (!isNum(score)) return '—';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

// 'success' | 'info' | 'warning' | 'danger' | 'neutral' — the screen maps these to colours.
const scoreTone = (score) => {
  if (!isNum(score)) return 'neutral';
  if (score >= 85) return 'success';
  if (score >= LOW_SCORE_THRESHOLD) return 'info';
  if (score >= 60) return 'warning';
  return 'danger';
};

const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const courseId = (course) => course && (course.id || course._id);

// Parses schedules such as "Mon/Wed 9:00-10:30 AM" into { days: ['Mon','Wed'], time: '9:00-10:30 AM' }.
const parseSchedule = (schedule) => {
  if (typeof schedule !== 'string' || !schedule.trim()) return { days: [], time: '' };
  const [dayPart, ...rest] = schedule.trim().split(/\s+/);
  const days = dayPart
    .split(/[\/,]/)
    .map((d) => d.trim().slice(0, 3))
    .map((d) => d.charAt(0).toUpperCase() + d.slice(1).toLowerCase())
    .filter((d) => DAY_NAMES.includes(d));
  if (days.length === 0) return { days: [], time: schedule.trim() };
  return { days, time: rest.join(' ') };
};

// Minutes after midnight for the start of a "9:00-10:30 AM" style range, for sorting.
const startMinutes = (time) => {
  const m = /^(\d{1,2})(?::(\d{2}))?/.exec(time || '');
  if (!m) return Number.MAX_SAFE_INTEGER;
  let hours = parseInt(m[1], 10);
  const minutes = m[2] ? parseInt(m[2], 10) : 0;
  const pm = /PM/i.test(time);
  // "11:00-12:30 PM": the suffix belongs to the end time, so only shift small hours.
  if (pm && hours < 8) hours += 12;
  return hours * 60 + minutes;
};

const buildCourseRows = (courses, performances) => {
  const byCourse = new Map();
  (performances || []).forEach((p) => p && byCourse.set(p.courseId, p));

  return (courses || []).map((course) => {
    const perf = byCourse.get(courseId(course)) || null;
    const average = perf ? mean(GRADE_FIELDS.map((f) => perf[f])) : null;
    const graded = perf ? GRADE_FIELDS.filter((f) => isNum(perf[f])).length : 0;
    const teacher =
      (course.teacher && (course.teacher.name || course.teacher)) || course.teacherName || null;
    return {
      id: courseId(course),
      code: course.code || '',
      name: course.name || 'Untitled course',
      credits: isNum(course.credits) ? course.credits : null,
      teacher: typeof teacher === 'string' ? teacher : null,
      room: course.room || null,
      schedule: course.schedule || '',
      average: round(average, 1),
      letter: letterGrade(average),
      tone: scoreTone(average),
      attendance: perf && isNum(perf.attendance) ? round(perf.attendance, 1) : null,
      gradedCount: graded,
      totalAssessments: GRADE_FIELDS.length,
    };
  });
};

const buildAssessmentBreakdown = (performances) =>
  ASSESSMENT_GROUPS.map((group) => {
    const values = [];
    (performances || []).forEach((p) => group.fields.forEach((f) => isNum(p && p[f]) && values.push(p[f])));
    const avg = mean(values);
    return { key: group.key, label: group.label, average: round(avg, 1), tone: scoreTone(avg), count: values.length };
  });

const buildSchedule = (courseRows, date = new Date()) => {
  const today = DAY_NAMES[date.getDay()];
  const sessions = [];
  courseRows.forEach((c) => {
    const { days, time } = parseSchedule(c.schedule);
    days.forEach((day) => sessions.push({ courseId: c.id, code: c.code, name: c.name, room: c.room, day, time }));
  });

  const todays = sessions
    .filter((s) => s.day === today)
    .sort((a, b) => startMinutes(a.time) - startMinutes(b.time));

  // Next teaching day after today that has at least one session.
  let next = null;
  for (let offset = 1; offset <= 7 && !next; offset++) {
    const day = DAY_NAMES[(date.getDay() + offset) % 7];
    const list = sessions.filter((s) => s.day === day).sort((a, b) => startMinutes(a.time) - startMinutes(b.time));
    if (list.length) next = { day, offset, sessions: list };
  }

  const weekly = DAY_NAMES.slice(1, 6).map((day) => ({
    day,
    isToday: day === today,
    count: sessions.filter((s) => s.day === day).length,
  }));

  return { today, todays, next, weekly };
};

const buildAttention = (courseRows) => {
  const items = [];
  courseRows.forEach((c) => {
    if (isNum(c.attendance) && c.attendance < LOW_ATTENDANCE_THRESHOLD) {
      items.push({
        id: `att-${c.id}`,
        kind: 'attendance',
        severity: c.attendance < 65 ? 'danger' : 'warning',
        title: 'Attendance below 75%',
        detail: `${c.code ? `${c.code} · ` : ''}${c.name}`,
        value: `${c.attendance}%`,
        courseId: c.id,
      });
    }
    if (isNum(c.average) && c.average < LOW_SCORE_THRESHOLD) {
      items.push({
        id: `score-${c.id}`,
        kind: 'grade',
        severity: c.average < 60 ? 'danger' : 'warning',
        title: 'Score needs improvement',
        detail: `${c.code ? `${c.code} · ` : ''}${c.name}`,
        value: `${c.average}%`,
        courseId: c.id,
      });
    }
    if (c.gradedCount === 0) {
      items.push({
        id: `nograde-${c.id}`,
        kind: 'pending',
        severity: 'info',
        title: 'No grades published yet',
        detail: `${c.code ? `${c.code} · ` : ''}${c.name}`,
        value: 'Pending',
        courseId: c.id,
      });
    }
  });
  const rank = { danger: 0, warning: 1, info: 2 };
  return items.sort((a, b) => rank[a.severity] - rank[b.severity]);
};

const normaliseNotifications = (notifications) =>
  (Array.isArray(notifications) ? notifications : [])
    .map((n) => ({
      id: n.id || n._id,
      title: n.title || 'Notification',
      message: n.message || '',
      type: n.type || 'other',
      read: Boolean(n.read),
      createdAt: n.createdAt ? new Date(n.createdAt) : null,
    }))
    .sort((a, b) => (b.createdAt ? b.createdAt.getTime() : 0) - (a.createdAt ? a.createdAt.getTime() : 0));

const relativeTime = (date, now = new Date()) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const diff = Math.max(0, now.getTime() - date.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const buildStudentDashboard = ({ student, courses, performances, notifications, gpa, now = new Date() }) => {
  const courseRows = buildCourseRows(courses, performances);
  const graded = courseRows.filter((c) => isNum(c.average));
  const overallAverage = round(mean(graded.map((c) => c.average)), 1);
  const attendance = round(mean(courseRows.map((c) => c.attendance)), 1);
  const totalCredits = courseRows.reduce((s, c) => s + (c.credits || 0), 0);
  const gpaValue = parseFloat(gpa);
  const notes = normaliseNotifications(notifications);

  const sortedByScore = [...graded].sort((a, b) => b.average - a.average);

  return {
    greeting: getGreeting(now),
    student: {
      name: (student && student.name) || 'Student',
      firstName: ((student && student.name) || 'Student').split(' ')[0],
      email: (student && student.email) || '',
      department: (student && student.department) || null,
      rollNo: (student && student.rollNo) || null,
      year: student && student.year ? student.year : null,
      photo: (student && student.photo) || null,
    },
    semester: (courses && courses.find((c) => c.semester) || {}).semester || null,
    kpis: {
      gpa: isNum(gpaValue) ? gpaValue.toFixed(2) : '0.00',
      overallAverage,
      overallLetter: letterGrade(overallAverage),
      overallTone: scoreTone(overallAverage),
      attendance,
      attendanceTone: isNum(attendance) ? (attendance >= LOW_ATTENDANCE_THRESHOLD ? 'success' : 'warning') : 'neutral',
      courseCount: courseRows.length,
      totalCredits,
    },
    courses: courseRows,
    strongest: sortedByScore[0] || null,
    weakest: sortedByScore.length > 1 ? sortedByScore[sortedByScore.length - 1] : null,
    assessments: buildAssessmentBreakdown(performances),
    schedule: buildSchedule(courseRows, now),
    attention: buildAttention(courseRows),
    notifications: notes,
    unreadCount: notes.filter((n) => !n.read).length,
  };
};

module.exports = {
  buildStudentDashboard,
  letterGrade,
  scoreTone,
  parseSchedule,
  relativeTime,
  getGreeting,
  LOW_SCORE_THRESHOLD,
  LOW_ATTENDANCE_THRESHOLD,
};
