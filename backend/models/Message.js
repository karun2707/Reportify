const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  senderId: {
    type: String,
    required: true
  },
  // For individual messages, this will be a single ID
  // For group messages, this will be an array of recipient IDs
  receiverId: {
    type: String
  },
  receiverIds: [{
    type: String
  }],
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  time: {
    type: String,
    required: true
  },
  courseId: {
    type: String
  },
  // Flag to indicate if this is a group message
  isGroupMessage: {
    type: Boolean,
    default: false
  },
  // Group name for group messages
  groupName: {
    type: String,
    trim: true
  },
  // Group description for group messages
  groupDescription: {
    type: String,
    trim: true
  },
  // Members of the group (for group messages)
  groupMembers: [{
    type: String
  }],
  // Creator of the group (for group messages)
  groupCreator: {
    type: String
  },
  readBy: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on update
messageSchema.pre('findOneAndUpdate', function (next) {
  this.set({ updatedAt: new Date() });
  next();
});

module.exports = mongoose.model('Message', messageSchema);