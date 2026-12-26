// Data access for messages.
const Message = require('../models/Message');

module.exports = {
  findAll: () => Message.find({}),
  findForUser: (userId) =>
    Message.find({ $or: [{ senderId: userId }, { receiverId: userId }] }),
  // Wider lookup used by the /api/data inbox: also matches group recipients and
  // group membership, newest first.
  findInboxForUser: (userId) =>
    Message.find({
      $or: [
        { senderId: userId },
        { receiverId: userId },
        { receiverIds: userId },
        { groupMembers: userId },
      ],
    }).sort({ createdAt: -1 }),
  findById: (id) => Message.findOne({ id }),
  create: (data) => Message.create(data),
  updateById: (id, update) =>
    Message.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  deleteById: (id) => Message.findOneAndDelete({ id }),
};
