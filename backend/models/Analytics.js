const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['student_performance', 'course_comparison', 'attendance', 'grade_distribution']
  },
  data: {
    type: mongoose.Schema.Types.Mixed, // Flexible data structure
    required: true
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  period: {
    type: String, // e.g., 'weekly', 'monthly', 'semester'
    default: 'monthly'
  },
  academicYear: {
    type: String
  },
  semester: {
    type: String
  }
});

module.exports = mongoose.model('Analytics', analyticsSchema);