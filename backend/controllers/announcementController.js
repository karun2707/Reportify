// HTTP layer for announcements. No business rules or data access.
const announcementService = require('../services/announcementService');
const asyncHandler = require('../middleware/asyncHandler');

const getAllAnnouncements = asyncHandler(async (req, res) => {
  res.json(await announcementService.getAll());
});

const getCourseAnnouncements = asyncHandler(async (req, res) => {
  res.json(await announcementService.getByCourse(req.params.courseId));
});

const getAnnouncementById = asyncHandler(async (req, res) => {
  res.json(await announcementService.getById(req.params.id));
});

const createAnnouncement = asyncHandler(async (req, res) => {
  res.status(201).json(await announcementService.create(req.body));
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  res.json(await announcementService.update(req.params.id, req.body));
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  await announcementService.remove(req.params.id);
  res.json({ message: 'Announcement removed' });
});

module.exports = {
  getAllAnnouncements,
  getCourseAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
