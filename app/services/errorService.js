// Error service to handle common error scenarios gracefully
import { Alert } from 'react-native';

class ErrorService {
  constructor() {
    this.errorCounts = {};
    this.suppressedErrors = new Set();
  }

  // Handle errors that should not show alerts to user
  suppressError(errorType) {
    this.suppressedErrors.add(errorType);
  }

  // Remove error suppression
  unSuppressError(errorType) {
    this.suppressedErrors.delete(errorType);
  }

  // Log error without showing alert
  logError(errorType, error, context = '') {
    if (!this.suppressedErrors.has(errorType)) {
      console.error(`${errorType} error${context ? ` in ${context}` : ''}:`, error.message || error);
    }
  }

  // Handle error with appropriate response
  handleError(errorType, error, options = {}) {
    const { showAlert = true, log = true, context = '', fallback = null } = options;

    if (log) {
      this.logError(errorType, error, context);
    }

    // Suppress certain error types that are expected during normal operation
    if (this.suppressedErrors.has(errorType)) {
      return fallback;
    }

    // Count errors to detect patterns
    if (!this.errorCounts[errorType]) {
      this.errorCounts[errorType] = 0;
    }
    this.errorCounts[errorType]++;

    // Don't show alerts for connection-related errors during normal operation
    if (showAlert && !errorType.includes('connection') && !errorType.includes('socket')) {
      const message = error.message || error.toString() || 'An unknown error occurred';
      Alert.alert(
        `${errorType} Error`,
        message,
        [{ text: 'OK', style: 'default' }]
      );
    }

    return fallback;
  }

  // Specific handler for socket connection errors (these are expected in development)
  handleSocketError(error, context = '') {
    // Socket connection errors are common in development and should not disrupt the user experience
    console.debug(`Socket connection error${context ? ` in ${context}` : ''}:`, error.message || error);
    // Don't show alerts for socket errors - just continue with degraded functionality
  }

  // Reset error counts
  resetErrorCount(errorType) {
    this.errorCounts[errorType] = 0;
  }

  // Get error count
  getErrorCount(errorType) {
    return this.errorCounts[errorType] || 0;
  }
}

const errorService = new ErrorService();

// Suppress common development errors that don't impact functionality
errorService.suppressError('socket_connection');
errorService.suppressError('connection_error');
errorService.suppressError('network_error');

export default errorService;