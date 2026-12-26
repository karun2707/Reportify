// HTTP layer for notifications. No business rules or data access.
const notificationService = require('../services/notificationService');
const asyncHandler = require('../middleware/asyncHandler');

const getUserNotifications = asyncHandler(async (req, res) => {
  res.json(await notificationService.getForUser(req.params.userId));
});

const getNotificationById = asyncHandler(async (req, res) => {
  res.json(await notificationService.getById(req.params.id));
});

const createNotification = asyncHandler(async (req, res) => {
  res.status(201).json(await notificationService.create(req.body));
});

const updateNotification = asyncHandler(async (req, res) => {
  res.json(await notificationService.update(req.params.id, req.body));
});

const deleteNotification = asyncHandler(async (req, res) => {
  await notificationService.remove(req.params.id);
  res.json({ message: 'Notification removed' });
});

const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.params.userId);
  res.json({ message: 'All notifications marked as read' });
});

module.exports = {
  getUserNotifications,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
  markAllRead,
};
