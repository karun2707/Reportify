const securityService = require('../backend/utils/securityService');

// Mock the environment variables
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_EXPIRE = '30d';

// Focus on testing the security service functions directly
describe('Security Service', () => {
  describe('sanitizeInput', () => {
    it('should sanitize string input to prevent XSS', () => {
      const maliciousInput = '<script>alert("xss")</script>Hello World';
      const sanitized = securityService.sanitizeInput(maliciousInput);
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).toContain('Hello World');
    });

    it('should sanitize object properties recursively', () => {
      const maliciousObject = {
        name: '<script>alert("xss")</script>John',
        email: 'john@example.com',
        details: {
          bio: '<img src=x onerror=alert("xss")>',
          role: 'user'
        }
      };
      
      const sanitized = securityService.sanitizeInput(maliciousObject);
      expect(sanitized.name).not.toContain('<script>');
      expect(sanitized.details.bio).not.toContain('onerror');
      expect(sanitized.email).toBe('john@example.com');
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      const result = securityService.validatePasswordStrength('Password123!');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject weak password - too short', () => {
      const result = securityService.validatePasswordStrength('pass');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject weak password - missing uppercase', () => {
      const result = securityService.validatePasswordStrength('password123!');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should reject weak password - missing lowercase', () => {
      const result = securityService.validatePasswordStrength('PASSWORD123!');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should reject weak password - missing number', () => {
      const result = securityService.validatePasswordStrength('Password!');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one number');
    });

    it('should reject weak password - missing special character', () => {
      const result = securityService.validatePasswordStrength('Password123');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one special character');
    });
  });

  describe('2FA Functions', () => {
    it('should generate 2FA secret', () => {
      const result = securityService.generate2FASecret('test@example.com', 'Test User');
      expect(result).toHaveProperty('secret');
      expect(result).toHaveProperty('otpAuthUrl');
      expect(result.secret).toBeTruthy();
      expect(result.otpAuthUrl).toContain('otpauth://totp/');
    });

    it('should verify valid 2FA token', () => {
      const { secret } = securityService.generate2FASecret('test@example.com', 'Test User');
      const token = require('otplib').authenticator.generate(secret);
      const result = securityService.verify2FAToken(secret, token);
      expect(result).toBe(true);
    });

    it('should reject invalid 2FA token', () => {
      const { secret } = securityService.generate2FASecret('test@example.com', 'Test User');
      const result = securityService.verify2FAToken(secret, '123456');
      expect(result).toBe(false);
    });

    it('should generate backup codes', () => {
      const codes = securityService.generateBackupCodes(5);
      expect(codes).toHaveLength(5);
      codes.forEach(code => {
        expect(code).toMatch(/^[A-Z0-9]{8}$/);
      });
    });

    it('should verify valid backup code', () => {
      const codes = securityService.generateBackupCodes();
      const result = securityService.verifyBackupCode(codes, codes[0]);
      expect(result).toBe(true);
    });

    it('should reject invalid backup code', () => {
      const codes = securityService.generateBackupCodes();
      const result = securityService.verifyBackupCode(codes, 'INVALID1');
      expect(result).toBe(false);
    });
  });

  describe('Rate Limiting', () => {
    it('should create general rate limiter', () => {
      const limiter = securityService.createRateLimiter();
      expect(limiter).toBeDefined();
    });

    it('should create auth rate limiter', () => {
      const limiter = securityService.createAuthRateLimiter();
      expect(limiter).toBeDefined();
    });
  });
});