// HTTP layer for performances: maps requests, records activity, emits events.
const performanceService = require('../services/performanceService');
const activityLog = require('../services/activityLogService');
const { emitPerformanceUpdate } = require('../events/performanceEvents');
const asyncHandler = require('../middleware/asyncHandler');

const actorId = (req, fallback) => (req.user ? req.user._id : fallback);

const getAllPerformances = asyncHandler(async (req, res) => {
  const performances = await performanceService.getAll();
  activityLog.logActivity(req, 'PERFORMANCES_LIST_VIEWED', {
    totalPerformances: performances.length,
    userId: actorId(req, 'Anonymous'),
  });
  res.json(performances);
});

const getStudentPerformances = asyncHandler(async (req, res) => {
  const performances = await performanceService.getByStudent(req.params.studentId);
  activityLog.logActivity(req, 'STUDENT_PERFORMANCES_VIEWED', {
    studentId: req.params.studentId,
    performanceCount: performances.length,
    accessedBy: actorId(req, 'Anonymous'),
  });
  res.json(performances);
});

const getCoursePerformances = asyncHandler(async (req, res) => {
  const performances = await performanceService.getByCourse(req.params.courseId);
  activityLog.logActivity(req, 'COURSE_PERFORMANCES_VIEWED', {
    courseId: req.params.courseId,
    performanceCount: performances.length,
    accessedBy: actorId(req, 'Anonymous'),
  });
  res.json(performances);
});

const getPerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId } = req.params;
  const performance = await performanceService.getOne(studentId, courseId);
  activityLog.logActivity(req, 'PERFORMANCE_DETAIL_VIEWED', {
    studentId,
    courseId,
    accessedBy: actorId(req, 'Anonymous'),
  });
  res.json(performance);
});

const upsertPerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId, ...performanceData } = req.body;
  const { performance, created } = await performanceService.upsert(studentId, courseId, performanceData);

  if (created) {
    activityLog.logActivity(req, 'GRADE_ADDED', {
      studentId,
      courseId,
      grade: performanceData.grade,
      addedBy: actorId(req, 'System'),
    });
  } else {
    activityLog.logGradeUpdate(req, studentId, courseId, performanceData);
  }

  emitPerformanceUpdate({ studentId, courseId, ...performanceData });
  res.status(201).json(performance);
});

const updatePerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId } = req.params;
  const performance = await performanceService.update(studentId, courseId, req.body);
  activityLog.logGradeUpdate(req, studentId, courseId, req.body);
  emitPerformanceUpdate({ studentId, courseId, ...req.body });
  res.json(performance);
});

const deletePerformance = asyncHandler(async (req, res) => {
  const { studentId, courseId } = req.params;
  await performanceService.remove(studentId, courseId);
  activityLog.logActivity(req, 'GRADE_DELETED', {
    studentId,
    courseId,
    deletedBy: actorId(req, 'System'),
  });
  res.json({ message: 'Performance data removed' });
});

module.exports = {
  getAllPerformances,
  getStudentPerformances,
  getCoursePerformances,
  getPerformance,
  upsertPerformance,
  updatePerformance,
  deletePerformance,
};
