const speakeasy = require('speakeasy');
const { authenticator } = require('otplib');
const rateLimit = require('express-rate-limit');
const xss = require('xss');

// Configure otplib
authenticator.options = {
  step: 30, // 30 second window
  window: 1, // 1 window tolerance
};

// Security service for input sanitization and 2FA
const securityService = {
  // Sanitize input to prevent XSS attacks
  sanitizeInput: (input) => {
    if (typeof input === 'string') {
      return xss(input);
    }
    
    if (typeof input === 'object' && input !== null) {
      const sanitized = {};
      for (const key in input) {
        if (input.hasOwnProperty(key)) {
          sanitized[key] = securityService.sanitizeInput(input[key]);
        }
      }
      return sanitized;
    }
    
    return input;
  },

  // Sanitize user data
  sanitizeUserData: (userData) => {
    const sanitized = { ...userData };
    
    // Sanitize text fields
    const textFields = ['name', 'email', 'department', 'rollNo', 'photo'];
    textFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = securityService.sanitizeInput(sanitized[field]);
      }
    });
    
    // Validate and sanitize role
    const validRoles = ['student', 'teacher', 'admin'];
    if (sanitized.role && !validRoles.includes(sanitized.role)) {
      delete sanitized.role;
    }
    
    // Ensure numeric fields are numbers
    if (sanitized.year) {
      sanitized.year = parseInt(sanitized.year, 10);
      if (isNaN(sanitized.year)) {
        delete sanitized.year;
      }
    }
    
    return sanitized;
  },

  // Sanitize course data
  sanitizeCourseData: (courseData) => {
    const sanitized = { ...courseData };
    
    // Sanitize text fields
    const textFields = ['code', 'name', 'description', 'schedule', 'room', 'department'];
    textFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = securityService.sanitizeInput(sanitized[field]);
      }
    });
    
    // Ensure numeric fields are numbers
    const numericFields = ['semester', 'year', 'totalClasses'];
    numericFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = parseInt(sanitized[field], 10);
        if (isNaN(sanitized[field])) {
          delete sanitized[field];
        }
      }
    });
    
    return sanitized;
  },

  // Sanitize performance data
  sanitizePerformanceData: (performanceData) => {
    const sanitized = { ...performanceData };
    
    // Ensure numeric fields are numbers and within valid range (0-100)
    const gradeFields = [
      'cat1', 'cat2', 'cat3', 
      'assignment1', 'assignment2', 
      'quiz1', 'quiz2'
    ];
    
    gradeFields.forEach(field => {
      if (sanitized[field] !== undefined && sanitized[field] !== null) {
        const value = parseFloat(sanitized[field]);
        if (!isNaN(value)) {
          // Clamp value between 0 and 100
          sanitized[field] = Math.max(0, Math.min(100, value));
        } else {
          delete sanitized[field];
        }
      }
    });
    
    return sanitized;
  },

  // Sanitize announcement data
  sanitizeAnnouncementData: (announcementData) => {
    const sanitized = { ...announcementData };
    
    // Sanitize text fields
    const textFields = ['title', 'content'];
    textFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = securityService.sanitizeInput(sanitized[field]);
      }
    });
    
    // Sanitize teacherId and courseId
    if (sanitized.teacherId) {
      sanitized.teacherId = securityService.sanitizeInput(sanitized.teacherId);
    }
    
    if (sanitized.courseId) {
      sanitized.courseId = securityService.sanitizeInput(sanitized.courseId);
    }
    
    return sanitized;
  },

  // Sanitize message data
  sanitizeMessageData: (messageData) => {
    const sanitized = { ...messageData };
    
    // Sanitize text fields
    const textFields = ['subject', 'message'];
    textFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = securityService.sanitizeInput(sanitized[field]);
      }
    });
    
    // Sanitize IDs
    const idFields = ['senderId', 'receiverId'];
    idFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = securityService.sanitizeInput(sanitized[field]);
      }
    });
    
    // Sanitize receiverIds array
    if (Array.isArray(sanitized.receiverIds)) {
      sanitized.receiverIds = sanitized.receiverIds.map(id => 
        securityService.sanitizeInput(id)
      );
    }
    
    return sanitized;
  },

  // Generate 2FA secret
  generate2FASecret: (email, name) => {
    const secret = authenticator.generateSecret();
    
    const otpAuthUrl = authenticator.keyuri(
      email,
      `Reportify - ${name}`,
      secret
    );
    
    return {
      secret,
      otpAuthUrl
    };
  },

  // Verify 2FA token
  verify2FAToken: (secret, token) => {
    try {
      return authenticator.check(token, secret);
    } catch (error) {
      console.error('2FA verification error:', error);
      return false;
    }
  },

  // Generate backup codes
  generateBackupCodes: (count = 10) => {
    const codes = [];
    for (let i = 0; i < count; i++) {
      // Generate 8-character alphanumeric code
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  },

  // Verify backup code
  verifyBackupCode: (backupCodes, code) => {
    return backupCodes.includes(code);
  },

  // Hash backup code for storage
  hashBackupCode: async (code) => {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(code, salt);
  },

  // Compare backup code
  compareBackupCode: async (code, hashedCode) => {
    const bcrypt = require('bcryptjs');
    return await bcrypt.compare(code, hashedCode);
  },

  // Rate limiting middleware
  createRateLimiter: (options = {}) => {
    const defaultOptions = {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    };
    
    return rateLimit({
      ...defaultOptions,
      ...options
    });
  },

  // Strict rate limiting for authentication endpoints
  createAuthRateLimiter: () => {
    return rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // limit each IP to 5 requests per windowMs
      message: 'Too many authentication attempts, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    });
  },

  // Validate password strength
  validatePasswordStrength: (password) => {
    const errors = [];
    
    // Minimum length
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    // At least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    // At least one lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    // At least one number
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    // At least one special character
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Validate email format
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
};

module.exports = securityService;