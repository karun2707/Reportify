// Validation service for Reportify application
export const validationService = {
  // Validate email format
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate password strength
  validatePassword: (password) => {
    // At least 8 characters, one uppercase, one lowercase, one number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return {
      isValid: passwordRegex.test(password),
      errors: validationService.getPasswordErrors(password)
    };
  },

  // Get specific password errors
  getPasswordErrors: (password) => {
    const errors = [];
    
    if (!password) {
      errors.push('Password is required');
      return errors;
    }
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    return errors;
  },

  // Validate required fields
  validateRequired: (value, fieldName) => {
    if (!value || value.toString().trim() === '') {
      return `${fieldName} is required`;
    }
    return null;
  },

  // Validate user registration data
  validateUserRegistration: (userData) => {
    const errors = {};
    
    // Validate name
    const nameError = validationService.validateRequired(userData.name, 'Name');
    if (nameError) errors.name = nameError;
    
    // Validate email
    if (!userData.email) {
      errors.email = 'Email is required';
    } else if (!validationService.validateEmail(userData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Validate password
    if (!userData.password) {
      errors.password = 'Password is required';
    } else {
      const passwordValidation = validationService.validatePassword(userData.password);
      if (!passwordValidation.isValid) {
        errors.password = passwordValidation.errors[0]; // Take the first error
      }
    }
    
    // Validate role
    if (!userData.role) {
      errors.role = 'Role is required';
    } else if (!['student', 'teacher', 'admin'].includes(userData.role)) {
      errors.role = 'Invalid role selected';
    }
    
    // Validate department for teachers and students
    if ((userData.role === 'student' || userData.role === 'teacher') && !userData.department) {
      errors.department = 'Department is required';
    }
    
    // Validate roll number for students
    if (userData.role === 'student' && !userData.rollNo) {
      errors.rollNo = 'Roll number is required';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  // Validate course data
  validateCourse: (courseData) => {
    const errors = {};
    
    // Validate code
    const codeError = validationService.validateRequired(courseData.code, 'Course code');
    if (codeError) errors.code = codeError;
    
    // Validate name
    const nameError = validationService.validateRequired(courseData.name, 'Course name');
    if (nameError) errors.name = nameError;
    
    // Validate semester
    const semesterError = validationService.validateRequired(courseData.semester, 'Semester');
    if (semesterError) errors.semester = semesterError;
    
    // Validate department
    const departmentError = validationService.validateRequired(courseData.department, 'Department');
    if (departmentError) errors.department = departmentError;
    
    // Validate schedule
    const scheduleError = validationService.validateRequired(courseData.schedule, 'Schedule');
    if (scheduleError) errors.schedule = scheduleError;
    
    // Validate room
    const roomError = validationService.validateRequired(courseData.room, 'Room');
    if (roomError) errors.room = roomError;
    
    // Validate total classes
    if (!courseData.totalClasses) {
      errors.totalClasses = 'Total classes is required';
    } else if (isNaN(courseData.totalClasses) || courseData.totalClasses <= 0) {
      errors.totalClasses = 'Total classes must be a positive number';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  // Validate performance data
  validatePerformance: (performanceData) => {
    const errors = {};
    
    // Validate numeric fields
    const numericFields = ['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];
    
    numericFields.forEach(field => {
      if (performanceData[field] !== undefined && performanceData[field] !== null && performanceData[field] !== '') {
        const value = parseFloat(performanceData[field]);
        if (isNaN(value) || value < 0 || value > 100) {
          errors[field] = 'Grade must be a number between 0 and 100';
        }
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};

export default validationService;