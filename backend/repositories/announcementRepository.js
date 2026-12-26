// Data access for announcements.
const Announcement = require('../models/Announcement');

module.exports = {
  findAll: () => Announcement.find({}),
  findByCourse: (courseId) => Announcement.find({ courseId }),
  findById: (id) => Announcement.findOne({ id }),
  create: (data) => Announcement.create(data),
  updateById: (id, update) =>
    Announcement.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  deleteById: (id) => Announcement.findOneAndDelete({ id }),
};
