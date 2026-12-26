// HTTP layer for the /api/data surface. Maps requests to dataService and
// converts domain documents into the frontend DTO shapes the client expects.
// No business rules or data access live here. (Message/announcement responses
// are returned raw, exactly as before — not run through the converters.)
const dataService = require('../services/dataService');
const asyncHandler = require('../middleware/asyncHandler');
const {
  convertUserToFrontend,
  convertCourseToFrontend,
  convertPerformanceToFrontend,
} = require('../utils/db');

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await dataService.getAllUsers();
  res.json(users.map(convertUserToFrontend));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await dataService.getUserById(req.params.id);
  res.json(convertUserToFrontend(user));
});

const getAllStudents = asyncHandler(async (req, res) => {
  const students = await dataService.getStudents();
  res.json(students.map(convertUserToFrontend));
});

const getAllTeachers = asyncHandler(async (req, res) => {
  const teachers = await dataService.getTeachers();
  res.json(teachers.map(convertUserToFrontend));
});

const getUserCourses = asyncHandler(async (req, res) => {
  const { role, entries } = await dataService.getUserCourses(req.params.userId);
  const courses = entries.map(({ course, teacher, students }) => {
    if (role === 'student') {
      return { ...convertCourseToFrontend(course), teacher: teacher ? convertUserToFrontend(teacher) : null };
    }
    if (role === 'teacher') {
      return { ...convertCourseToFrontend(course), students: students.map(convertUserToFrontend) };
    }
    return convertCourseToFrontend(course);
  });
  res.json(courses);
});

const getCourseStudents = asyncHandler(async (req, res) => {
  const students = await dataService.getCourseStudents(req.params.courseId);
  res.json(students.map(convertUserToFrontend));
});

const getPerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId } = req.params;
  const performance = await dataService.getPerformance(studentId, courseId);
  res.json(convertPerformanceToFrontend(performance));
});

const getStudentPerformances = asyncHandler(async (req, res) => {
  const performances = await dataService.getStudentPerformances(req.params.studentId);
  res.json(performances.map(convertPerformanceToFrontend));
});

const updatePerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId } = req.params;
  const performance = await dataService.upsertPerformance(studentId, courseId, req.body);
  res.json(convertPerformanceToFrontend(performance));
});

const getCourseAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await dataService.getCourseAnnouncements(req.params.courseId);
  res.json(announcements);
});

const addAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await dataService.addAnnouncement(req.body);
  res.status(201).json(announcement);
});

const getUserMessages = asyncHandler(async (req, res) => {
  const messages = await dataService.getUserInbox(req.params.userId);
  res.json(messages);
});

const sendMessage = asyncHandler(async (req, res) => {
  const message = await dataService.sendMessage(req.body);
  res.status(201).json(message);
});

const sendGroupMessage = asyncHandler(async (req, res) => {
  const message = await dataService.sendGroupMessage(req.body);
  res.status(201).json(message);
});

const createMessageGroup = asyncHandler(async (req, res) => {
  const group = await dataService.createMessageGroup(req.body);
  res.status(201).json(group);
});

const calculateStudentGPA = asyncHandler(async (req, res) => {
  const gpa = await dataService.calculateStudentGPA(req.params.studentId);
  res.json(gpa);
});

// Stubs preserved from the original: no persistence yet, always empty.
const getUserNotifications = asyncHandler(async (req, res) => {
  res.json([]);
});

const getUserAnalytics = asyncHandler(async (req, res) => {
  res.json([]);
});

module.exports = {
  getAllUsers,
  getUserById,
  getUserCourses,
  getCourseStudents,
  getPerformance,
  getStudentPerformances,
  updatePerformance,
  getCourseAnnouncements,
  addAnnouncement,
  getUserMessages,
  sendMessage,
  sendGroupMessage,
  createMessageGroup,
  calculateStudentGPA,
  getAllStudents,
  getAllTeachers,
  getUserNotifications,
  getUserAnalytics,
};
