// Unit tests for validationService.js
import { validationService } from '../app/services/validationService';

describe('Validation Service', () => {
  describe('validateEmail', () => {
    it('should return true for valid email addresses', () => {
      expect(validationService.validateEmail('test@example.com')).toBe(true);
      expect(validationService.validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(validationService.validateEmail('test123@test-domain.org')).toBe(true);
    });

    it('should return false for invalid email addresses', () => {
      expect(validationService.validateEmail('invalid-email')).toBe(false);
      expect(validationService.validateEmail('test@')).toBe(false);
      expect(validationService.validateEmail('@example.com')).toBe(false);
      expect(validationService.validateEmail('test@example')).toBe(false);
    });

    it('should return false for empty or null values', () => {
      expect(validationService.validateEmail('')).toBe(false);
      expect(validationService.validateEmail(null)).toBe(false);
      expect(validationService.validateEmail(undefined)).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('should return true for valid passwords', () => {
      const result = validationService.validatePassword('Password123');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return false for passwords without uppercase letters', () => {
      const result = validationService.validatePassword('password123');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should return false for passwords without lowercase letters', () => {
      const result = validationService.validatePassword('PASSWORD123');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should return false for passwords without numbers', () => {
      const result = validationService.validatePassword('Password');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one number');
    });

    it('should return false for passwords shorter than 8 characters', () => {
      const result = validationService.validatePassword('Pass1');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should return false for empty passwords', () => {
      const result = validationService.validatePassword('');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password is required');
    });
  });

  describe('validateRequired', () => {
    it('should return null for valid required fields', () => {
      expect(validationService.validateRequired('test value', 'Test Field')).toBeNull();
      expect(validationService.validateRequired(123, 'Test Field')).toBeNull();
      expect(validationService.validateRequired(true, 'Test Field')).toBeNull();
    });

    it('should return error message for empty required fields', () => {
      expect(validationService.validateRequired('', 'Test Field')).toBe('Test Field is required');
      expect(validationService.validateRequired(null, 'Test Field')).toBe('Test Field is required');
      expect(validationService.validateRequired(undefined, 'Test Field')).toBe('Test Field is required');
    });
  });

  describe('validateUserRegistration', () => {
    it('should validate valid user registration data', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123',
        role: 'student',
        department: 'Computer Science',
        rollNo: 'ROLL001'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should return errors for missing required fields', () => {
      const userData = {
        email: 'john@example.com',
        password: 'Password123'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.name).toBe('Name is required');
    });

    it('should return error for invalid email', () => {
      const userData = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'Password123',
        role: 'student'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBe('Please enter a valid email address');
    });

    it('should return error for invalid password', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'weak',
        role: 'student'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.password).toBeDefined();
    });

    it('should return error for invalid role', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123',
        role: 'invalid-role'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.role).toBe('Invalid role selected');
    });

    it('should require department for students', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123',
        role: 'student'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.department).toBe('Department is required');
    });

    it('should require roll number for students', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123',
        role: 'student',
        department: 'Computer Science'
      };

      const result = validationService.validateUserRegistration(userData);
      expect(result.isValid).toBe(false);
      expect(result.errors.rollNo).toBe('Roll number is required');
    });
  });

  describe('validateCourse', () => {
    it('should validate valid course data', () => {
      const courseData = {
        code: 'CS101',
        name: 'Introduction to Computer Science',
        semester: 'Fall 2024',
        department: 'Computer Science',
        schedule: 'Mon/Wed/Fri 9:00-10:00',
        room: 'A101',
        totalClasses: 40
      };

      const result = validationService.validateCourse(courseData);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should return errors for missing required fields', () => {
      const courseData = {
        name: 'Introduction to Computer Science',
        semester: 'Fall 2024'
      };

      const result = validationService.validateCourse(courseData);
      expect(result.isValid).toBe(false);
      expect(result.errors.code).toBe('Course code is required');
      expect(result.errors.department).toBe('Department is required');
    });

    it('should return error for invalid totalClasses', () => {
      const courseData = {
        code: 'CS101',
        name: 'Introduction to Computer Science',
        semester: 'Fall 2024',
        department: 'Computer Science',
        schedule: 'Mon/Wed/Fri 9:00-10:00',
        room: 'A101',
        totalClasses: -5
      };

      const result = validationService.validateCourse(courseData);
      expect(result.isValid).toBe(false);
      expect(result.errors.totalClasses).toBe('Total classes must be a positive number');
    });

    it('should return error for non-numeric totalClasses', () => {
      const courseData = {
        code: 'CS101',
        name: 'Introduction to Computer Science',
        semester: 'Fall 2024',
        department: 'Computer Science',
        schedule: 'Mon/Wed/Fri 9:00-10:00',
        room: 'A101',
        totalClasses: 'invalid'
      };

      const result = validationService.validateCourse(courseData);
      expect(result.isValid).toBe(false);
      expect(result.errors.totalClasses).toBe('Total classes must be a positive number');
    });
  });

  describe('validatePerformance', () => {
    it('should validate valid performance data', () => {
      const performanceData = {
        cat1: 85,
        cat2: 90,
        cat3: 78,
        assignment1: 92,
        assignment2: 88,
        quiz1: 80,
        quiz2: 85
      };

      const result = validationService.validatePerformance(performanceData);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should return errors for invalid grade values', () => {
      const performanceData = {
        cat1: 150, // Invalid - above 100
        cat2: -10, // Invalid - below 0
        cat3: 85
      };

      const result = validationService.validatePerformance(performanceData);
      expect(result.isValid).toBe(false);
      expect(result.errors.cat1).toBe('Grade must be a number between 0 and 100');
      expect(result.errors.cat2).toBe('Grade must be a number between 0 and 100');
    });

    it('should allow null and undefined values', () => {
      const performanceData = {
        cat1: null,
        cat2: undefined,
        cat3: 85
      };

      const result = validationService.validatePerformance(performanceData);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should validate string numbers', () => {
      const performanceData = {
        cat1: '85', // String number should be valid
        cat2: 90
      };

      const result = validationService.validatePerformance(performanceData);
      expect(result.isValid).toBe(true);
    });
  });
});