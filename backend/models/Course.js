const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  semester: {
    type: String,
    required: true,
    trim: true
  },
  teacherId: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  schedule: {
    type: String,
    required: true
  },
  room: {
    type: String,
    required: true
  },
  studentIds: [{
    type: String
  }],
  totalClasses: {
    type: Number,
    required: true
  },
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
courseSchema.pre('findOneAndUpdate', function (next) {
  this.set({ updatedAt: new Date() });
  next();
});

module.exports = mongoose.model('Course', courseSchema);