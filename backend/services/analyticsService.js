// Analytics business logic. No HTTP/socket knowledge.
const analyticsRepository = require('../repositories/analyticsRepository');
const HttpError = require('../utils/HttpError');

// Builds the lookup from a userId plus any provided optional filters.
const getForUser = (userId, filters = {}) => {
  const query = { userId };
  ['type', 'period', 'academicYear', 'semester'].forEach((key) => {
    if (filters[key]) query[key] = filters[key];
  });
  return analyticsRepository.find(query);
};

const getById = async (id) => {
  const analytics = await analyticsRepository.findById(id);
  if (!analytics) throw new HttpError(404, 'Analytics data not found');
  return analytics;
};

const create = (data) => {
  const { userId, type, data: payload, period, academicYear, semester } = data;
  return analyticsRepository.create({
    id: `a${Date.now()}`,
    userId,
    type,
    data: payload,
    period,
    academicYear,
    semester,
  });
};

const update = async (id, data) => {
  const existing = await analyticsRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Analytics data not found');
  return analyticsRepository.updateById(id, data);
};

const remove = async (id) => {
  const existing = await analyticsRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Analytics data not found');
  await analyticsRepository.deleteById(id);
};

module.exports = { getForUser, getById, create, update, remove };
