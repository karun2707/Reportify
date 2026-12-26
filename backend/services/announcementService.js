// Announcement business logic. No HTTP/socket knowledge.
const announcementRepository = require('../repositories/announcementRepository');
const HttpError = require('../utils/HttpError');

const getAll = () => announcementRepository.findAll();
const getByCourse = (courseId) => announcementRepository.findByCourse(courseId);

const getById = async (id) => {
  const announcement = await announcementRepository.findById(id);
  if (!announcement) throw new HttpError(404, 'Announcement not found');
  return announcement;
};

const create = (data) => {
  const { courseId, teacherId, title, content, date } = data;
  return announcementRepository.create({
    id: `a${Date.now()}`,
    courseId,
    teacherId,
    title,
    content,
    date: date || new Date(),
  });
};

const update = async (id, data) => {
  const existing = await announcementRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Announcement not found');
  return announcementRepository.updateById(id, data);
};

const remove = async (id) => {
  const existing = await announcementRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Announcement not found');
  await announcementRepository.deleteById(id);
};

module.exports = { getAll, getByCourse, getById, create, update, remove };
