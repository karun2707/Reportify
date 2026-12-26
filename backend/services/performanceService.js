// Performance business logic. No HTTP/socket knowledge.
const performanceRepository = require('../repositories/performanceRepository');
const HttpError = require('../utils/HttpError');

const getAll = () => performanceRepository.findAll();
const getByStudent = (studentId) => performanceRepository.findByStudent(studentId);
const getByCourse = (courseId) => performanceRepository.findByCourse(courseId);

const getOne = async (studentId, courseId) => {
  const performance = await performanceRepository.findOne(studentId, courseId);
  if (!performance) throw new HttpError(404, 'Performance data not found');
  return performance;
};

// Create-or-update. Returns the record plus whether it was newly created so
// the caller can record the right activity.
const upsert = async (studentId, courseId, data) => {
  const existing = await performanceRepository.findOne(studentId, courseId);
  if (existing) {
    const performance = await performanceRepository.update(studentId, courseId, data);
    return { performance, created: false };
  }
  const performance = await performanceRepository.create({ studentId, courseId, ...data });
  return { performance, created: true };
};

const update = async (studentId, courseId, data) => {
  const existing = await performanceRepository.findOne(studentId, courseId);
  if (!existing) throw new HttpError(404, 'Performance data not found');
  return performanceRepository.update(studentId, courseId, data);
};

const remove = async (studentId, courseId) => {
  const existing = await performanceRepository.findOne(studentId, courseId);
  if (!existing) throw new HttpError(404, 'Performance data not found');
  await performanceRepository.deleteOne(studentId, courseId);
};

module.exports = { getAll, getByStudent, getByCourse, getOne, upsert, update, remove };
