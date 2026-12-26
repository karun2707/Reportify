const express = require('express');
const errorHandler = require('../middleware/errorHandler');
const { protect, staffOnly } = require('../middleware/auth');
const {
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
  getUserAnalytics
} = require('../controllers/dataController');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

// User routes
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.get('/users/role/students', getAllStudents);
router.get('/users/role/teachers', getAllTeachers);

// Course routes
router.get('/users/:userId/courses', getUserCourses);
router.get('/courses/:courseId/students', getCourseStudents);

// Performance routes
router.get('/performances/student/:studentId', getStudentPerformances);
router.get('/performances/:studentId/:courseId', getPerformance);
router.put('/performances/:studentId/:courseId', staffOnly, updatePerformance);
router.post('/performances/:studentId/:courseId', staffOnly, updatePerformance);

// Announcement routes
router.get('/courses/:courseId/announcements', getCourseAnnouncements);
router.post('/announcements', staffOnly, addAnnouncement);

// Message routes
router.get('/users/:userId/messages', getUserMessages);
router.post('/messages', sendMessage);
router.post('/messages/group', sendGroupMessage);
router.post('/messages/group/create', createMessageGroup);

// GPA calculation
router.get('/students/:studentId/gpa', calculateStudentGPA);

// Notification routes
router.get('/users/:userId/notifications', getUserNotifications);

// Analytics routes
router.get('/users/:userId/analytics', getUserAnalytics);

router.use(errorHandler);

module.exports = router;