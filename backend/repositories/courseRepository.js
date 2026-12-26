// Data access for courses. The ONLY place that knows how courses are stored.
// Services depend on this interface, not on Mongoose directly.
const Course = require('../models/Course');

module.exports = {
  findAll: () => Course.find({}),
  findById: (id) => Course.findOne({ id }),
  findByTeacher: (teacherId) => Course.find({ teacherId }),
  findByStudent: (studentId) => Course.find({ studentIds: studentId }),
  create: (data) => Course.create(data),
  updateById: (id, update) =>
    Course.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  addStudent: (id, studentId) =>
    Course.findOneAndUpdate(
      { id },
      { $addToSet: { studentIds: studentId } },
      { new: true }
    ),
  removeStudent: (id, studentId) =>
    Course.findOneAndUpdate(
      { id },
      { $pull: { studentIds: studentId } },
      { new: true }
    ),
  deleteById: (id) => Course.findOneAndDelete({ id }),
};
