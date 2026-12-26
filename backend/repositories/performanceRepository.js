// Data access for performance records.
const Performance = require('../models/Performance');

module.exports = {
  findAll: () => Performance.find({}),
  findByStudent: (studentId) => Performance.find({ studentId }),
  findByCourse: (courseId) => Performance.find({ courseId }),
  findOne: (studentId, courseId) => Performance.findOne({ studentId, courseId }),
  create: (data) => Performance.create(data),
  update: (studentId, courseId, update) =>
    Performance.findOneAndUpdate({ studentId, courseId }, { $set: update }, { new: true }),
  deleteOne: (studentId, courseId) =>
    Performance.findOneAndDelete({ studentId, courseId }),
};
