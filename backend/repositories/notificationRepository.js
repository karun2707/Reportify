// Data access for notifications.
const Notification = require('../models/Notification');

module.exports = {
  findForUser: (userId) => Notification.find({ userId }).sort({ createdAt: -1 }),
  findById: (id) => Notification.findOne({ id }),
  create: (data) => Notification.create(data),
  updateById: (id, update) =>
    Notification.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  deleteById: (id) => Notification.findOneAndDelete({ id }),
  markAllRead: (userId) =>
    Notification.updateMany({ userId, read: false }, { $set: { read: true } }),
};
