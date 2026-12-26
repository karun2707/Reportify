// Data access for analytics records.
const Analytics = require('../models/Analytics');

module.exports = {
  find: (query) => Analytics.find(query).sort({ generatedAt: -1 }),
  findById: (id) => Analytics.findOne({ id }),
  create: (data) => Analytics.create(data),
  updateById: (id, update) =>
    Analytics.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  deleteById: (id) => Analytics.findOneAndDelete({ id }),
};
