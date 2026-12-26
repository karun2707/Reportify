const ActivityLog = {
  logActivity: (req, action, details = {}) => {
    const user = req.user || {};
    const userId = user._id || 'Anonymous';
    const userRole = user.role || 'Guest';
    const ipAddress = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 
                      (req.headers['x-forwarded-for'] ? req.headers['x-forwarded-for'].split(',')[0] : 'Unknown');
    const userAgent = req.get('User-Agent') || 'Unknown';
    
    console.log(`\n📊 ACTIVITY LOG:`);
    console.log(`   🕐 Timestamp: ${new Date().toISOString()}`);
    console.log(`   👤 User ID: ${userId}`);
    console.log(`   👔 Role: ${userRole}`);
    console.log(`   🌐 IP: ${ipAddress}`);
    console.log(`   📱 Agent: ${userAgent.substring(0, 50)}...`);
    console.log(`   📍 Action: ${action}`);
    if (Object.keys(details).length > 0) {
      console.log(`   📝 Details:`, details);
    }
    console.log('   ' + '='.repeat(50));
  },
  
  logLogin: (req, user) => {
    ActivityLog.logActivity(req, 'USER_LOGIN', {
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      role: user.role
    });
  },
  
  logLogout: (req, userId) => {
    ActivityLog.logActivity(req, 'USER_LOGOUT', {
      userId: userId
    });
  },
  
  logCourseCreation: (req, courseData) => {
    ActivityLog.logActivity(req, 'COURSE_CREATED', {
      courseCode: courseData.courseCode,
      courseTitle: courseData.courseTitle,
      createdBy: req.user ? req.user._id : 'System'
    });
  },
  
  logCourseUpdate: (req, courseId, updateData) => {
    ActivityLog.logActivity(req, 'COURSE_UPDATED', {
      courseId: courseId,
      updatedBy: req.user ? req.user._id : 'System',
      fieldsUpdated: Object.keys(updateData)
    });
  },
  
  logGradeUpdate: (req, studentId, courseId, gradeData) => {
    ActivityLog.logActivity(req, 'GRADE_UPDATED', {
      studentId: studentId,
      courseId: courseId,
      updatedBy: req.user ? req.user._id : 'System',
      newGrade: gradeData.grade
    });
  },
  
  logMessageSent: (req, messageData) => {
    ActivityLog.logActivity(req, 'MESSAGE_SENT', {
      senderId: req.user ? req.user._id : 'System',
      recipientId: messageData.recipientId || 'Multiple',
      subject: messageData.subject || 'No Subject'
    });
  },
  
  logDataExport: (req, dataType) => {
    ActivityLog.logActivity(req, 'DATA_EXPORTED', {
      dataType: dataType,
      exportedBy: req.user ? req.user._id : 'System'
    });
  },
  
  logFailedLogin: (req, email) => {
    ActivityLog.logActivity(req, 'FAILED_LOGIN_ATTEMPT', {
      attemptedEmail: email,
      ipAddress: req.ip || 'Unknown'
    });
  }
};

module.exports = ActivityLog;