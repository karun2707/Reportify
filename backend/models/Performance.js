const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    index: true
  },
  courseId: {
    type: String,
    required: true,
    index: true
  },
  cat1: {
    type: Number,
    min: 0,
    max: 100
  },
  cat2: {
    type: Number,
    min: 0,
    max: 100
  },
  cat3: {
    type: Number,
    min: 0,
    max: 100
  },
  assignment1: {
    type: Number,
    min: 0,
    max: 100
  },
  assignment2: {
    type: Number,
    min: 0,
    max: 100
  },
  quiz1: {
    type: Number,
    min: 0,
    max: 100
  },
  quiz2: {
    type: Number,
    min: 0,
    max: 100
  },
  attendedClasses: {
    type: Number,
    default: 0
  },
  attendance: {
    type: Number,
    min: 0,
    max: 100
  },
  comments: {
    type: Map,
    of: String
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

// Create a compound index for studentId and courseId
performanceSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

// Update timestamp on update
performanceSchema.pre('findOneAndUpdate', function (next) {
  this.set({ updatedAt: new Date() });
  next();
});

module.exports = mongoose.model('Performance', performanceSchema);