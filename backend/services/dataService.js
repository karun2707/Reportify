// Business logic for the /api/data surface: user/course/performance/message
// orchestration, GPA computation, and input validation. Knows nothing about
// HTTP or DTO shaping — it returns domain documents/values and signals known
// failures via HttpError. The controller maps results to frontend shapes.
const userRepository = require('../repositories/userRepository');
const courseRepository = require('../repositories/courseRepository');
const performanceRepository = require('../repositories/performanceRepository');
const announcementRepository = require('../repositories/announcementRepository');
const messageRepository = require('../repositories/messageRepository');
const HttpError = require('../utils/HttpError');

const GRADE_FIELDS = ['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];

const getAllUsers = () => userRepository.findAll();

const getUserById = async (id) => {
  const user = await userRepository.findByBusinessId(id);
  if (!user) throw new HttpError(404, 'User not found');
  return user;
};

const getStudents = () => userRepository.findByRole('student');
const getTeachers = () => userRepository.findByRole('teacher');

// Returns the user's role plus per-course enrichment descriptors (raw docs);
// the controller converts them to frontend shape.
const getUserCourses = async (userId) => {
  const user = await userRepository.findByBusinessId(userId);
  if (!user) throw new HttpError(404, 'User not found');

  let courses = [];
  if (user.role === 'student') {
    courses = await courseRepository.findByStudent(user.id);
  } else if (user.role === 'teacher') {
    courses = await courseRepository.findByTeacher(user.id);
  }

  const entries = await Promise.all(
    courses.map(async (course) => {
      if (user.role === 'student') {
        const teacher = await userRepository.findByBusinessId(course.teacherId);
        return { course, teacher };
      }
      if (user.role === 'teacher') {
        const students = await userRepository.findByBusinessIds(course.studentIds);
        return { course, students };
      }
      return { course };
    })
  );

  return { role: user.role, entries };
};

const getCourseStudents = async (courseId) => {
  const course = await courseRepository.findById(courseId);
  if (!course) throw new HttpError(404, 'Course not found');
  return userRepository.findByBusinessIds(course.studentIds);
};

const getPerformance = async (studentId, courseId) => {
  const performance = await performanceRepository.findOne(studentId, courseId);
  if (!performance) throw new HttpError(404, 'Performance data not found');
  return performance;
};

const getStudentPerformances = (studentId) => performanceRepository.findByStudent(studentId);

const upsertPerformance = async (studentId, courseId, performanceData) => {
  for (const field of GRADE_FIELDS) {
    const raw = performanceData[field];
    if (raw !== undefined && raw !== null && raw !== '') {
      const value = parseFloat(raw);
      if (isNaN(value) || value < 0 || value > 100) {
        throw new HttpError(400, `Grade for ${field} must be a number between 0 and 100`);
      }
    }
  }

  const existing = await performanceRepository.findOne(studentId, courseId);
  if (existing) {
    return performanceRepository.update(studentId, courseId, performanceData);
  }
  return performanceRepository.create({ studentId, courseId, ...performanceData });
};

const getCourseAnnouncements = (courseId) => announcementRepository.findByCourse(courseId);

const addAnnouncement = async ({ courseId, teacherId, title, content, date }) => {
  if (!courseId || !teacherId || !title || !content) {
    throw new HttpError(400, 'Course ID, Teacher ID, Title, and Content are required');
  }
  return announcementRepository.create({
    id: `a${Date.now()}`,
    courseId,
    teacherId,
    title,
    content,
    date: date || new Date(),
  });
};

const getUserInbox = (userId) => messageRepository.findInboxForUser(userId);

const sendMessage = async ({ senderId, receiverId, subject, message, time, courseId }) => {
  if (!senderId || !receiverId || !subject || !message) {
    throw new HttpError(400, 'Sender ID, Receiver ID, Subject, and Message are required');
  }
  return messageRepository.create({
    id: `m${Date.now()}`,
    senderId,
    receiverId,
    subject,
    message,
    time: time || 'Just now',
    courseId,
    isGroupMessage: false,
  });
};

const sendGroupMessage = async ({ senderId, receiverIds, subject, message, time, groupName, groupDescription, courseId }) => {
  if (!senderId || !receiverIds || !Array.isArray(receiverIds) || receiverIds.length === 0 || !subject || !message) {
    throw new HttpError(400, 'Sender ID, Receiver IDs (array), Subject, and Message are required');
  }
  return messageRepository.create({
    id: `gm${Date.now()}`,
    senderId,
    receiverIds,
    subject,
    message,
    time: time || 'Just now',
    courseId,
    isGroupMessage: true,
    groupName: groupName || 'Group Message',
    groupDescription,
    groupMembers: [senderId, ...receiverIds],
    groupCreator: senderId,
  });
};

const createMessageGroup = async ({ creatorId, memberIds, groupName, groupDescription }) => {
  if (!creatorId || !memberIds || !Array.isArray(memberIds) || memberIds.length === 0 || !groupName) {
    throw new HttpError(400, 'Creator ID, Member IDs (array), and Group Name are required');
  }
  return messageRepository.create({
    id: `grp${Date.now()}`,
    senderId: creatorId,
    receiverIds: memberIds,
    subject: `Group Created: ${groupName}`,
    message: groupDescription || `Group "${groupName}" has been created`,
    time: 'Just now',
    isGroupMessage: true,
    groupName,
    groupDescription,
    groupMembers: [creatorId, ...memberIds],
    groupCreator: creatorId,
  });
};

const calculateStudentGPA = async (studentId) => {
  const performances = await performanceRepository.findByStudent(studentId);
  if (performances.length === 0) return '0.00';

  let totalGrade = 0;
  let count = 0;

  performances.forEach((perf) => {
    const grades = [
      perf.cat1, perf.cat2, perf.cat3,
      perf.assignment1, perf.assignment2,
      perf.quiz1, perf.quiz2,
    ].filter((g) => g !== null && g !== undefined);

    if (grades.length > 0) {
      const avg = grades.reduce((sum, g) => sum + g, 0) / grades.length;
      totalGrade += avg;
      count++;
    }
  });

  if (count === 0) return '0.00';
  const gpa = (totalGrade / count) / 25; // Convert to 4.0 scale
  return gpa.toFixed(2);
};

module.exports = {
  getAllUsers,
  getUserById,
  getStudents,
  getTeachers,
  getUserCourses,
  getCourseStudents,
  getPerformance,
  getStudentPerformances,
  upsertPerformance,
  getCourseAnnouncements,
  addAnnouncement,
  getUserInbox,
  sendMessage,
  sendGroupMessage,
  createMessageGroup,
  calculateStudentGPA,
};
