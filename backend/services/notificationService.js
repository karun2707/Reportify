// Notification business logic. Owns the "create notification and optionally
// email the user" use case. No HTTP/socket knowledge.
const notificationRepository = require('../repositories/notificationRepository');
const userRepository = require('../repositories/userRepository');
const { sendNotificationEmail } = require('../utils/emailService');
const HttpError = require('../utils/HttpError');

const getForUser = (userId) => notificationRepository.findForUser(userId);

const getById = async (id) => {
  const notification = await notificationRepository.findById(id);
  if (!notification) throw new HttpError(404, 'Notification not found');
  return notification;
};

const create = async (data) => {
  const { userId, title, message, type, relatedId, sendEmail = false } = data;

  const notification = await notificationRepository.create({
    id: `n${Date.now()}`,
    userId,
    title,
    message,
    type,
    relatedId,
  });

  // Email delivery is best-effort: a failure must not fail notification creation.
  if (sendEmail) {
    try {
      const user = await userRepository.findByBusinessId(userId);
      if (user) {
        await sendNotificationEmail(user, { title, message, type: type || 'other' });
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
    }
  }

  return notification;
};

const update = async (id, data) => {
  const existing = await notificationRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Notification not found');
  return notificationRepository.updateById(id, data);
};

const remove = async (id) => {
  const existing = await notificationRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Notification not found');
  await notificationRepository.deleteById(id);
};

const markAllRead = (userId) => notificationRepository.markAllRead(userId);

module.exports = { getForUser, getById, create, update, remove, markAllRead };
