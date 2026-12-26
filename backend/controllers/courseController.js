// HTTP layer for courses: maps requests to the service, shapes responses,
// records request-scoped activity, and triggers real-time events. Contains no
// business rules or data access.
const courseService = require('../services/courseService');
const activityLog = require('../services/activityLogService');
const { emitCourseUpdate } = require('../events/courseEvents');
const asyncHandler = require('../middleware/asyncHandler');

const actorId = (req, fallback) => (req.user ? req.user._id : fallback);

const getAllCourses = asyncHandler(async (req, res) => {
  const courses = await courseService.getAllCourses();
  activityLog.logActivity(req, 'COURSES_LIST_VIEWED', {
    totalCourses: courses.length,
    userId: actorId(req, 'Anonymous'),
  });
  res.json(courses);
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id);
  activityLog.logActivity(req, 'COURSE_DETAIL_VIEWED', {
    courseId: course.id,
    courseName: course.name,
    userId: actorId(req, 'Anonymous'),
  });
  res.json(course);
});

const getCoursesForUser = asyncHandler(async (req, res) => {
  const { user, courses } = await courseService.getCoursesForUser(req.params.userId);
  activityLog.logActivity(req, 'USER_COURSES_ACCESSED', {
    userId: req.params.userId,
    role: user.role,
    courseCount: courses.length,
  });
  res.json(courses);
});

const getCourseStudents = asyncHandler(async (req, res) => {
  const { course, students } = await courseService.getCourseStudents(req.params.id);
  activityLog.logActivity(req, 'COURSE_STUDENTS_ACCESSED', {
    courseId: course.id,
    courseName: course.name,
    studentCount: students.length,
  });
  res.json(students);
});

const addStudent = asyncHandler(async (req, res) => {
  const { id: courseId } = req.params;
  const { studentId } = req.body;
  const course = await courseService.addStudent(courseId, studentId);
  activityLog.logActivity(req, 'STUDENT_ENROLLED_IN_COURSE', {
    courseId,
    studentId,
    updatedBy: actorId(req, 'System'),
  });
  emitCourseUpdate(course);
  res.status(200).json(course);
});

const removeStudent = asyncHandler(async (req, res) => {
  const { id: courseId, studentId } = req.params;
  const course = await courseService.removeStudent(courseId, studentId);
  activityLog.logActivity(req, 'STUDENT_REMOVED_FROM_COURSE', {
    courseId,
    studentId,
    updatedBy: actorId(req, 'System'),
  });
  emitCourseUpdate(course);
  res.status(200).json(course);
});

const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body);
  activityLog.logCourseCreation(req, {
    courseCode: req.body.code,
    courseName: req.body.name,
    teacherId: req.body.teacherId,
  });
  emitCourseUpdate(course);
  res.status(201).json(course);
});

const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const course = await courseService.updateCourse(id, req.body);
  activityLog.logCourseUpdate(req, id, req.body);
  emitCourseUpdate(course);
  res.json(course);
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await courseService.deleteCourse(req.params.id);
  activityLog.logActivity(req, 'COURSE_DELETED', {
    courseId: req.params.id,
    courseName: course.name,
    deletedBy: actorId(req, 'System'),
  });
  res.json({ message: 'Course removed' });
});

module.exports = {
  getAllCourses,
  getCourseById,
  getCoursesForUser,
  getCourseStudents,
  addStudent,
  removeStudent,
  createCourse,
  updateCourse,
  deleteCourse,
};
