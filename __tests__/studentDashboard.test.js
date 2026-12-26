const {
  buildStudentDashboard,
  letterGrade,
  parseSchedule,
  relativeTime,
} = require('../app/domain/studentDashboard');
const { MOCK_USERS, getMockCoursesForUser, getMockPerformancesForStudent } = require('../app/data/mockData');

// Wednesday 10 Dec 2025, 08:30 local time
const WEDNESDAY = new Date(2025, 11, 10, 8, 30);

describe('studentDashboard domain', () => {
  const base = {
    student: MOCK_USERS.s001,
    courses: getMockCoursesForUser('s001'),
    performances: getMockPerformancesForStudent('s001'),
    notifications: [],
    gpa: '3.53',
    now: WEDNESDAY,
  };

  test('builds KPIs from courses and performances', () => {
    const vm = buildStudentDashboard(base);
    expect(vm.greeting).toBe('Good morning');
    expect(vm.student.firstName).toBe('John');
    expect(vm.kpis.gpa).toBe('3.53');
    expect(vm.kpis.courseCount).toBe(3);
    expect(vm.kpis.totalCredits).toBe(11);
    expect(vm.kpis.overallAverage).toBeCloseTo(88.2, 1);
    expect(vm.kpis.overallLetter).toBe('B');
    expect(vm.kpis.attendance).toBeNull(); // mock performances carry no attendance
    expect(vm.semester).toBe('Fall 2024');
  });

  test('ranks strongest and weakest courses', () => {
    const vm = buildStudentDashboard(base);
    expect(vm.strongest.code).toBe('CS103');
    expect(vm.weakest.code).toBe('CS102');
  });

  test("lists today's classes in start-time order", () => {
    const vm = buildStudentDashboard(base);
    expect(vm.schedule.today).toBe('Wed');
    expect(vm.schedule.todays.map((s) => s.code)).toEqual(['CS101', 'CS103']);
    expect(vm.schedule.next.day).toBe('Thu');
    expect(vm.schedule.weekly.find((d) => d.day === 'Wed')).toEqual({ day: 'Wed', isToday: true, count: 2 });
  });

  test('flags low attendance, low scores and ungraded courses', () => {
    const vm = buildStudentDashboard({
      ...base,
      performances: [
        { courseId: 'c001', cat1: 50, cat2: 55, attendance: 60 },
        { courseId: 'c002', cat1: 90, attendance: 72 },
      ],
    });
    const kinds = vm.attention.map((a) => `${a.kind}:${a.courseId}:${a.severity}`);
    expect(kinds).toEqual(
      expect.arrayContaining(['attendance:c001:danger', 'grade:c001:danger', 'attendance:c002:warning', 'pending:c003:info'])
    );
    expect(vm.attention[0].severity).toBe('danger');
    expect(vm.kpis.attendance).toBe(66);
  });

  test('sorts notifications newest first and counts unread', () => {
    const vm = buildStudentDashboard({
      ...base,
      notifications: [
        { id: 'n1', title: 'Old', message: 'a', type: 'grade', read: true, createdAt: '2025-12-01T00:00:00Z' },
        { id: 'n2', title: 'New', message: 'b', type: 'message', read: false, createdAt: '2025-12-09T00:00:00Z' },
      ],
    });
    expect(vm.notifications.map((n) => n.id)).toEqual(['n2', 'n1']);
    expect(vm.unreadCount).toBe(1);
  });

  test('handles an empty student without throwing', () => {
    const vm = buildStudentDashboard({ student: null, courses: [], performances: [], notifications: null, gpa: undefined, now: WEDNESDAY });
    expect(vm.kpis.gpa).toBe('0.00');
    expect(vm.kpis.overallAverage).toBeNull();
    expect(vm.courses).toEqual([]);
    expect(vm.schedule.todays).toEqual([]);
    expect(vm.schedule.next).toBeNull();
  });

  test('helpers', () => {
    expect(letterGrade(91)).toBe('A');
    expect(letterGrade(59)).toBe('F');
    expect(letterGrade(null)).toBe('—');
    expect(parseSchedule('Tue/Thu 11:00-12:30 PM')).toEqual({ days: ['Tue', 'Thu'], time: '11:00-12:30 PM' });
    expect(parseSchedule('TBA')).toEqual({ days: [], time: 'TBA' });
    expect(relativeTime(new Date(WEDNESDAY.getTime() - 3 * 3600000), WEDNESDAY)).toBe('3h ago');
  });
});
