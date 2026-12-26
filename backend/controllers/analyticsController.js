// HTTP layer for analytics. No business rules or data access.
const analyticsService = require('../services/analyticsService');
const asyncHandler = require('../middleware/asyncHandler');

const getUserAnalytics = asyncHandler(async (req, res) => {
  const { type, period, academicYear, semester } = req.query;
  const analytics = await analyticsService.getForUser(req.params.userId, {
    type,
    period,
    academicYear,
    semester,
  });
  res.json(analytics);
});

const getAnalyticsById = asyncHandler(async (req, res) => {
  res.json(await analyticsService.getById(req.params.id));
});

const createAnalytics = asyncHandler(async (req, res) => {
  res.status(201).json(await analyticsService.create(req.body));
});

const updateAnalytics = asyncHandler(async (req, res) => {
  res.json(await analyticsService.update(req.params.id, req.body));
});

const deleteAnalytics = asyncHandler(async (req, res) => {
  await analyticsService.remove(req.params.id);
  res.json({ message: 'Analytics data removed' });
});

// Stubs: the current data model is user-scoped, so these return empty lists.
const getCourseAnalytics = asyncHandler(async (req, res) => {
  res.json([]);
});

const getInstitutionAnalytics = asyncHandler(async (req, res) => {
  res.json([]);
});

module.exports = {
  getUserAnalytics,
  getAnalyticsById,
  createAnalytics,
  updateAnalytics,
  deleteAnalytics,
  getCourseAnalytics,
  getInstitutionAnalytics,
};
