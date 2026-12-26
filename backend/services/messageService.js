// Message business logic. No HTTP/socket knowledge.
const messageRepository = require('../repositories/messageRepository');
const HttpError = require('../utils/HttpError');

const getAll = () => messageRepository.findAll();
const getForUser = (userId) => messageRepository.findForUser(userId);

const getById = async (id) => {
  const message = await messageRepository.findById(id);
  if (!message) throw new HttpError(404, 'Message not found');
  return message;
};

const create = (data) => {
  const { senderId, receiverId, subject, message, time, courseId } = data;
  return messageRepository.create({
    id: `m${Date.now()}`,
    senderId,
    receiverId,
    subject,
    message,
    time: time || 'Just now',
    courseId,
  });
};

const update = async (id, data) => {
  const existing = await messageRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Message not found');
  return messageRepository.updateById(id, data);
};

const remove = async (id) => {
  const existing = await messageRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Message not found');
  await messageRepository.deleteById(id);
};

module.exports = { getAll, getForUser, getById, create, update, remove };
