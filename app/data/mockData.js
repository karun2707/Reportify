// Seed-matching mock fixtures used by the data layer when a known demo id is
// requested. Kept out of the data-access logic so the resolver code stays free
// of hard-coded sample data. CommonJS so it can be required from plain Node
// tests without a React Native transform; consumed from ESM via Babel interop.

const MOCK_USERS = {
  s001: {
    id: 's001',
    name: 'John Student',
    email: 'john.student@example.com',
    role: 'student',
    department: 'Computer Science',
    rollNo: 'CS2024001',
    year: 2,
    photo: 'https://randomuser.me/api/portraits/men/32.jpg',
    courseIds: ['c001', 'c002', 'c003'],
  },
  t001: {
    id: 't001',
    name: 'Jane Teacher',
    email: 'jane.teacher@example.com',
    role: 'teacher',
    department: 'Computer Science',
    photo: 'https://randomuser.me/api/portraits/women/44.jpg',
    courseIds: ['c003', 'c004', 'c005', 'c006'],
  },
  a001: {
    id: 'a001',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    department: 'Administration',
    photo: 'https://randomuser.me/api/portraits/men/97.jpg',
  },
};

const MOCK_COURSES = [
  {
    id: 'c001',
    code: 'CS101',
    name: 'Introduction to Programming',
    category: 'Core',
    credits: 4,
    semester: 'Fall 2024',
    teacher: { id: 't001', name: 'Jane Teacher' },
    students: ['s001'],
    schedule: 'Mon/Wed 9:00-10:30 AM',
    room: 'Room A101',
  },
  {
    id: 'c002',
    code: 'CS102',
    name: 'Data Structures',
    category: 'Core',
    credits: 4,
    semester: 'Fall 2024',
    teacher: { id: 't001', name: 'Jane Teacher' },
    students: ['s001'],
    schedule: 'Tue/Thu 11:00-12:30 PM',
    room: 'Room A102',
  },
  {
    id: 'c003',
    code: 'CS103',
    name: 'Algorithms',
    category: 'Core',
    credits: 3,
    semester: 'Fall 2024',
    teacher: { id: 't001', name: 'Jane Teacher' },
    students: ['s001'],
    schedule: 'Mon/Wed 2:00-3:30 PM',
    room: 'Room A103',
  },
];

const MOCK_PERFORMANCES = {
  s001_c001: {
    id: 'perf_s001_c001',
    studentId: 's001',
    courseId: 'c001',
    cat1: 85,
    cat2: 90,
    cat3: 88,
    assignment1: 92,
    assignment2: 87,
    quiz1: 89,
    quiz2: 91,
  },
  s001_c002: {
    id: 'perf_s001_c002',
    studentId: 's001',
    courseId: 'c002',
    cat1: 78,
    cat2: 85,
    cat3: 82,
    assignment1: 88,
    assignment2: 84,
    quiz1: 86,
    quiz2: 89,
  },
  s001_c003: {
    id: 'perf_s001_c003',
    studentId: 's001',
    courseId: 'c003',
    cat1: 92,
    cat2: 88,
    cat3: 90,
    assignment1: 95,
    assignment2: 93,
    quiz1: 91,
    quiz2: 89,
  },
};

const isMockUser = (userId) => userId in MOCK_USERS;

const getMockUser = (userId) => MOCK_USERS[userId] || null;

const getMockCourse = (courseId) =>
  MOCK_COURSES.find((course) => course.id === courseId) || null;

const getMockCoursesForUser = (userId) =>
  MOCK_COURSES.filter((course) => course.students && course.students.includes(userId));

const getMockPerformance = (studentId, courseId) =>
  MOCK_PERFORMANCES[`${studentId}_${courseId}`] || null;

const getMockPerformancesForStudent = (studentId) =>
  Object.values(MOCK_PERFORMANCES).filter((perf) => perf.studentId === studentId);

module.exports = {
  MOCK_USERS,
  MOCK_COURSES,
  MOCK_PERFORMANCES,
  isMockUser,
  getMockUser,
  getMockCourse,
  getMockCoursesForUser,
  getMockPerformance,
  getMockPerformancesForStudent,
};
