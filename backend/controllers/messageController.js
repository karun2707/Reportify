// HTTP layer for messages: maps requests, records activity, emits events.
const messageService = require('../services/messageService');
const activityLog = require('../services/activityLogService');
const { emitMessageReceived } = require('../events/messageEvents');
const asyncHandler = require('../middleware/asyncHandler');

const actorId = (req, fallback) => (req.user ? req.user._id : fallback);

const getAllMessages = asyncHandler(async (req, res) => {
  const messages = await messageService.getAll();
  activityLog.logActivity(req, 'MESSAGES_LIST_VIEWED', {
    totalMessages: messages.length,
    userId: actorId(req, 'Anonymous'),
  });
  res.json(messages);
});

const getUserMessages = asyncHandler(async (req, res) => {
  const messages = await messageService.getForUser(req.params.userId);
  activityLog.logActivity(req, 'USER_MESSAGES_VIEWED', {
    userId: req.params.userId,
    messageCount: messages.length,
    accessedBy: actorId(req, 'Anonymous'),
  });
  res.json(messages);
});

const getMessageById = asyncHandler(async (req, res) => {
  const message = await messageService.getById(req.params.id);
  activityLog.logActivity(req, 'MESSAGE_DETAIL_VIEWED', {
    messageId: req.params.id,
    senderId: message.senderId,
    receiverId: message.receiverId,
    accessedBy: actorId(req, 'Anonymous'),
  });
  res.json(message);
});

const createMessage = asyncHandler(async (req, res) => {
  const message = await messageService.create(req.body);
  activityLog.logMessageSent(req, {
    senderId: req.body.senderId,
    receiverId: req.body.receiverId,
    subject: req.body.subject,
    courseId: req.body.courseId,
  });
  emitMessageReceived(message);
  res.status(201).json(message);
});

const updateMessage = asyncHandler(async (req, res) => {
  const message = await messageService.update(req.params.id, req.body);
  activityLog.logActivity(req, 'MESSAGE_UPDATED', {
    messageId: req.params.id,
    action: 'MARKED_AS_READ',
    updatedBy: actorId(req, 'System'),
  });
  res.json(message);
});

const deleteMessage = asyncHandler(async (req, res) => {
  await messageService.remove(req.params.id);
  activityLog.logActivity(req, 'MESSAGE_DELETED', {
    messageId: req.params.id,
    deletedBy: actorId(req, 'System'),
  });
  res.json({ message: 'Message removed' });
});

module.exports = {
  getAllMessages,
  getUserMessages,
  getMessageById,
  createMessage,
  updateMessage,
  deleteMessage,
};
