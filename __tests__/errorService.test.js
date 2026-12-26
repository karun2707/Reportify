// Unit tests for errorService.js
import { errorService } from '../app/services/errorService';

// Mock Alert module
const mockAlert = jest.fn();
jest.mock('react-native', () => ({
  Alert: {
    alert: mockAlert
  }
}));

describe('Error Service', () => {
  beforeEach(() => {
    mockAlert.mockClear();
    global.console.error = jest.fn();
  });

  describe('handleApiError', () => {
    it('should handle network errors', () => {
      const error = new Error('Network request failed');
      error.request = {};
      
      const result = errorService.handleApiError(error, 'test context');
      
      expect(mockAlert).toHaveBeenCalledWith('Connection Error', 'Unable to connect to server. Please check your internet connection and try again.', [{ text: 'OK' }]);
      expect(global.console.error).toHaveBeenCalledWith('Network Error:', error);
      expect(result).toBe('Unable to connect to server. Please check your internet connection and try again.');
    });

    it('should handle 401 authentication errors', () => {
      const error = new Error('Unauthorized');
      error.response = {
        status: 401,
        data: { message: 'Unauthorized' }
      };
      
      const result = errorService.handleApiError(error, 'test context');
      
      expect(mockAlert).toHaveBeenCalledWith('Authentication Error', 'Authentication failed. Please log in again.', [{ text: 'OK' }]);
      expect(result).toBe('Authentication failed. Please log in again.');
    });

    it('should handle 404 not found errors', () => {
      const error = new Error('Not Found');
      error.response = {
        status: 404,
        data: { message: 'Not Found' }
      };
      
      const result = errorService.handleApiError(error, 'test context');
      
      expect(mockAlert).toHaveBeenCalledWith('Error', 'Resource not found.', [{ text: 'OK' }]);
      expect(result).toBe('Resource not found.');
    });

    it('should handle generic errors with message', () => {
      const error = new Error('Something went wrong');
      error.response = {
        status: 500,
        data: { message: 'Internal Server Error' }
      };
      
      const result = errorService.handleApiError(error, 'test context');
      
      expect(mockAlert).toHaveBeenCalledWith('Error', 'Internal Server Error', [{ text: 'OK' }]);
      expect(result).toBe('Internal Server Error');
    });

    it('should handle errors without response', () => {
      const error = new Error('Generic error');
      
      const result = errorService.handleApiError(error, 'test context');
      
      expect(mockAlert).toHaveBeenCalledWith('Error', 'An unexpected error occurred. Please try again.', [{ text: 'OK' }]);
      expect(result).toBe('An unexpected error occurred. Please try again.');
    });
  });

  describe('handleValidationErrors', () => {
    it('should show alert for validation errors', () => {
      const errors = {
        name: 'Name is required',
        email: 'Email is required'
      };
      
      const result = errorService.handleValidationErrors(errors);
      
      expect(mockAlert).toHaveBeenCalledWith('Validation Error', 'Name is required', [{ text: 'OK' }]);
      expect(result).toBe('Name is required');
    });

    it('should return null for empty errors', () => {
      const errors = {};
      
      const result = errorService.handleValidationErrors(errors);
      
      expect(mockAlert).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('logError', () => {
    it('should log error information', () => {
      const error = new Error('Test error');
      error.response = {
        status: 500,
        data: { message: 'Internal Server Error' }
      };
      error.config = {
        url: '/api/test',
        method: 'GET'
      };
      
      errorService.logError(error, 'test context');
      
      expect(global.console.error).toHaveBeenCalledWith(
        'Error Log:',
        expect.stringContaining('Test error')
      );
    });
  });

  describe('handleNetworkError', () => {
    it('should handle network request failures', () => {
      const error = new Error('Network request failed');
      error.message = 'Network request failed';
      
      const result = errorService.handleNetworkError(error);
      
      expect(mockAlert).toHaveBeenCalledWith('Connection Error', 'Unable to connect to server. Please check your internet connection and try again.', [{ text: 'OK' }]);
      expect(result).toBe('Unable to connect to server. Please check your internet connection and try again.');
    });
  });

  describe('handleAuthError', () => {
    it('should handle 401 errors', () => {
      const error = new Error('Unauthorized');
      error.response = {
        status: 401
      };
      
      const result = errorService.handleAuthError(error);
      
      expect(mockAlert).toHaveBeenCalledWith('Authentication Error', 'Your session has expired. Please log in again.', [{ text: 'OK' }]);
      expect(result).toBe('Your session has expired. Please log in again.');
    });

    it('should handle 403 errors', () => {
      const error = new Error('Forbidden');
      error.response = {
        status: 403
      };
      
      const result = errorService.handleAuthError(error);
      
      expect(mockAlert).toHaveBeenCalledWith('Authentication Error', 'Access denied. Please contact your administrator.', [{ text: 'OK' }]);
      expect(result).toBe('Access denied. Please contact your administrator.');
    });
  });

  describe('handleFormError', () => {
    it('should handle string errors', () => {
      const error = 'Form validation failed';
      
      const result = errorService.handleFormError(error, 'test form');
      
      expect(mockAlert).toHaveBeenCalledWith('Form Error', 'Form validation failed', [{ text: 'OK' }]);
      expect(result).toBe('Form validation failed');
    });

    it('should handle error objects', () => {
      const error = new Error('Invalid input');
      
      const result = errorService.handleFormError(error, 'test form');
      
      expect(mockAlert).toHaveBeenCalledWith('Form Error', 'Invalid input', [{ text: 'OK' }]);
      expect(result).toBe('Invalid input');
    });
  });
});