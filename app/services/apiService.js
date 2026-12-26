// API Service to communicate with the backend server
// Check for various possible backend addresses
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.1.7:5004/api';

// Fallback addresses to try if primary fails
const FALLBACK_ADDRESSES = [
  'http://192.168.1.7:5004/api',
  'http://localhost:5004/api',
  'http://10.0.2.2:5004/api', // Android emulator
  'http://host.docker.internal:5004/api' // Docker
];

// Constants for API configuration
const API_CONSTANTS = {
  TIMEOUT_MS: 20000, // Reduce long stalls when a base URL is unreachable
  DEFAULT_MAX_RETRIES: 1,
  RETRY_DELAY_BASE_MS: 1000, // 1 second
  ERROR_MESSAGES: {
    NETWORK: 'Network connection failed. Please check your internet connection and try again.',
    TIMEOUT: 'Request timed out. Please try again.',
    DEFAULT: 'An unexpected error occurred. Please try again.',
    SERVER_UNREACHABLE: 'Server is unreachable. Please ensure the backend is running.'
  },
  STATUS_CODES: {
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    SERVER_ERROR: 500,
    BAD_GATEWAY: 502,
    SERVICE_UNAVAILABLE: 503,
    GATEWAY_TIMEOUT: 504
  }
};

// Simple in-memory token storage for React Native
let authToken = null;

// Set auth token
export const setAuthToken = (token) => {
  authToken = token;
};

// Get auth token
export const getAuthToken = () => {
  return authToken;
};

// Clear auth token
export const clearAuthToken = () => {
  authToken = null;
};

// Import error service to handle errors gracefully
import errorService from './errorService';

// Enhanced error handling with user feedback
const handleApiError = (error, endpoint, operation, requestUrl) => {
  // Use error service to handle the error gracefully
  errorService.handleSocketError(error, `${operation} - ${endpoint}`);
  
  console.debug(`API Error for ${endpoint}:`, error?.message || error); // Changed to debug to reduce console noise
  if (requestUrl) {
    console.debug(`Request URL: ${requestUrl}`);
  } else {
    console.debug(`Request URL: ${API_BASE_URL}${endpoint}`);
  }
  
  // Create user-friendly error messages
  let userMessage = API_CONSTANTS.ERROR_MESSAGES.DEFAULT;
  
  if (error?.isNetworkError) {
    userMessage = API_CONSTANTS.ERROR_MESSAGES.NETWORK;
  } else if (error?.response) {
    switch (error.response.status) {
      case API_CONSTANTS.STATUS_CODES.BAD_REQUEST:
        userMessage = 'Invalid request. Please check your input and try again.';
        break;
      case API_CONSTANTS.STATUS_CODES.UNAUTHORIZED:
        userMessage = 'Authentication failed. Please log in again.';
        break;
      case API_CONSTANTS.STATUS_CODES.FORBIDDEN:
        userMessage = 'Access denied. You do not have permission to perform this action.';
        break;
      case API_CONSTANTS.STATUS_CODES.NOT_FOUND:
        userMessage = 'Resource not found.';
        break;
      case API_CONSTANTS.STATUS_CODES.CONFLICT:
        userMessage = 'Conflict detected. This item may already exist.';
        break;
      case API_CONSTANTS.STATUS_CODES.UNPROCESSABLE_ENTITY:
        userMessage = 'Unable to process request. Please check your input.';
        break;
      case API_CONSTANTS.STATUS_CODES.TOO_MANY_REQUESTS:
        userMessage = 'Too many requests. Please wait a moment and try again.';
        break;
      case API_CONSTANTS.STATUS_CODES.SERVER_ERROR:
        userMessage = 'Server error. Please try again later.';
        break;
      case API_CONSTANTS.STATUS_CODES.BAD_GATEWAY:
      case API_CONSTANTS.STATUS_CODES.SERVICE_UNAVAILABLE:
      case API_CONSTANTS.STATUS_CODES.GATEWAY_TIMEOUT:
        userMessage = 'Service temporarily unavailable. Please try again later.';
        break;
      default:
        userMessage = error.data?.message || userMessage;
    }
  } else if (error?.message) {
    userMessage = error.message;
  }
  
  // Attach additional error information
  const enhancedError = new Error(userMessage);
  enhancedError.originalError = error;
  enhancedError.endpoint = endpoint;
  enhancedError.operation = operation;
  enhancedError.statusCode = error?.response?.status;
  enhancedError.isNetworkError = error?.isNetworkError || false;
  
  return enhancedError;
};

// Enhanced API request function with comprehensive error handling and fallback addresses
const apiRequest = async (endpoint, options = {}, operation = 'API Request') => {
  // Array of addresses to try.
  // If the primary is localhost/127.0.0.1, de-prioritize it because it usually won't work on physical devices.
  const shouldDeprioritizePrimary = /localhost|127\.0\.0\.1/.test(API_BASE_URL);
  const primaryFirst = [API_BASE_URL, ...FALLBACK_ADDRESSES.filter(addr => addr !== API_BASE_URL)];
  const primaryLast = [...FALLBACK_ADDRESSES.filter(addr => addr !== API_BASE_URL), API_BASE_URL];
  const addressesToTry = shouldDeprioritizePrimary ? primaryLast : primaryFirst;
  
  let lastError;
  
  for (const baseUrl of addressesToTry) {
    const requestUrl = `${baseUrl}${endpoint}`;
    try {
      console.debug(`Making API request to: ${requestUrl}`); // Changed to debug
      
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONSTANTS.TIMEOUT_MS); // 60 second timeout
      
      const response = await fetch(`${baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
          ...options.headers,
        },
        ...options,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      let data;
      const contentType = response.headers.get('content-type');
      
      // Handle different response types
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }
      
      if (!response.ok) {
        const error = new Error(data.message || 'Something went wrong');
        error.response = response;
        error.data = data;
        throw error;
      }
      
      // If successful, update the main API_BASE_URL to use this address for future requests
      // This ensures consistency in case we had to fall back to a different address
      // In a real app, you'd probably want to persist this setting
      return data;
    } catch (error) {
      // Handle timeout
      if (error.name === 'AbortError') {
        const timeoutError = new Error(API_CONSTANTS.ERROR_MESSAGES.TIMEOUT);
        timeoutError.isTimeout = true;
        lastError = handleApiError(timeoutError, endpoint, operation, requestUrl);
      } else {
        // Enhance error object with more details
        if (!error.response) {
          error.isNetworkError = true;
          // Check if it's a network error (server unreachable)
          if (error.message && (error.message.includes('Network request failed') || 
                                error.message.includes('Failed to fetch') ||
                                error.message.includes('Network'))) {
            error.isNetworkError = true;
          }
        }
        
        lastError = handleApiError(error, endpoint, operation, requestUrl);
      }

      // The server answered (e.g. 401/403/404): this address works, so report
      // its error instead of letting a fallback address's network failure
      // overwrite it.
      if (error.response) {
        throw lastError;
      }

      // If this was the last address to try, throw the error
      if (baseUrl === addressesToTry[addressesToTry.length - 1]) {
        throw lastError;
      }
      
      // Otherwise, try the next address
      console.debug(`Failed to connect to ${baseUrl}, trying next address...`); // Changed to debug
    }
  }
  
  // Throw the last error if all addresses failed
  throw lastError;
};

// Enhanced API request with retry logic
const apiRequestWithRetry = async (endpoint, options = {}, operation = 'API Request', maxRetries = API_CONSTANTS.DEFAULT_MAX_RETRIES) => {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await apiRequest(endpoint, options, operation);
      return result;
    } catch (error) {
      lastError = error;
      
      // Don't retry for certain errors
      if (error.statusCode === API_CONSTANTS.STATUS_CODES.BAD_REQUEST || 
          error.statusCode === API_CONSTANTS.STATUS_CODES.UNAUTHORIZED || 
          error.statusCode === API_CONSTANTS.STATUS_CODES.FORBIDDEN || 
          error.statusCode === API_CONSTANTS.STATUS_CODES.NOT_FOUND ||
          error.statusCode === API_CONSTANTS.STATUS_CODES.UNPROCESSABLE_ENTITY || 
          error.isTimeout) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * API_CONSTANTS.RETRY_DELAY_BASE_MS; // 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
};

// Auth API
export const authAPI = {
  login: async (email, password) => {
    // Validate inputs before making request
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    try {
      const result = await apiRequestWithRetry('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }, 'Login');
      
      // Store token if provided
      if (result.token) {
        setAuthToken(result.token);
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  },

  register: async (userData) => {
    // Validate required fields
    if (!userData.email || !userData.password || !userData.name) {
      throw new Error('Name, email, and password are required');
    }
    
    try {
      const result = await apiRequestWithRetry('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }, 'Register');
      
      return result;
    } catch (error) {
      throw error;
    }
  },
  
  // Logout function
  logout: () => {
    clearAuthToken();
    return Promise.resolve({ message: 'Logged out successfully' });
  }
};

// User API
export const userAPI = {
  getUserById: async (userId) => {
    return await apiRequestWithRetry(`/users/${userId}`, {
      method: 'GET',
    }, 'Get User By ID');
  },

  updateUser: async (userId, userData) => {
    return await apiRequestWithRetry(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }, 'Update User');
  },

  getAllUsers: async () => {
    return await apiRequestWithRetry('/users', {
      method: 'GET',
    }, 'Get All Users');
  },

  getAllStudents: async () => {
    return await apiRequestWithRetry('/users/role/students', {
      method: 'GET',
    }, 'Get All Students');
  },

  getAllTeachers: async () => {
    return await apiRequestWithRetry('/users/role/teachers', {
      method: 'GET',
    }, 'Get All Teachers');
  },

  deleteUser: async (userId) => {
    return await apiRequestWithRetry(`/users/${userId}`, {
      method: 'DELETE',
    }, 'Delete User');
  },

  // Keep backwards compatibility with older app code expecting userAPI.register()
  register: async (userData) => {
    return await authAPI.register(userData);
  }
};

// Course API
export const courseAPI = {
  getCourseById: async (courseId) => {
    return await apiRequestWithRetry(`/courses/${courseId}`, {
      method: 'GET',
    }, 'Get Course By ID');
  },

  createCourse: async (courseData) => {
    return await apiRequestWithRetry('/courses', {
      method: 'POST',
      body: JSON.stringify(courseData),
    }, 'Create Course');
  },

  updateCourse: async (courseId, courseData) => {
    return await apiRequestWithRetry(`/courses/${courseId}`, {
      method: 'PUT',
      body: JSON.stringify(courseData),
    }, 'Update Course');
  },

  deleteCourse: async (courseId) => {
    return await apiRequestWithRetry(`/courses/${courseId}`, {
      method: 'DELETE',
    }, 'Delete Course');
  },

  getUserCourses: async (userId) => {
    return await apiRequestWithRetry(`/courses/user/${userId}`, {
      method: 'GET',
    }, 'Get User Courses');
  },

  getCourseStudents: async (courseId) => {
    return await apiRequestWithRetry(`/courses/${courseId}/students`, {
      method: 'GET',
    }, 'Get Course Students');
  },

  addStudentToCourse: async (courseId, studentId) => {
    return await apiRequestWithRetry(`/courses/${courseId}/students`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    }, 'Add Student To Course');
  },

  removeStudentFromCourse: async (courseId, studentId) => {
    return await apiRequestWithRetry(`/courses/${courseId}/students/${studentId}`, {
      method: 'DELETE',
    }, 'Remove Student From Course');
  }
};

// Performance API
export const performanceAPI = {
  getPerformance: async (studentId, courseId) => {
    return await apiRequestWithRetry(`/performances/${studentId}/${courseId}`, {
      method: 'GET',
    }, 'Get Performance');
  },

  updatePerformance: async (studentId, courseId, performanceData) => {
    return await apiRequestWithRetry(`/performances/${studentId}/${courseId}`, {
      method: 'PUT',
      body: JSON.stringify(performanceData),
    }, 'Update Performance');
  },

  getStudentPerformances: async (studentId) => {
    return await apiRequestWithRetry(`/performances/student/${studentId}`, {
      method: 'GET',
    }, 'Get Student Performances');
  },

  getCoursePerformances: async (courseId) => {
    return await apiRequestWithRetry(`/performances/course/${courseId}`, {
      method: 'GET',
    }, 'Get Course Performances');
  },

  calculateStudentGPA: async (studentId) => {
    return await apiRequestWithRetry(`/data/students/${studentId}/gpa`, {
      method: 'GET',
    }, 'Calculate Student GPA');
  }
};

// Message API
export const messageAPI = {
  getUserMessages: async (userId) => {
    return await apiRequestWithRetry(`/data/users/${userId}/messages`, {
      method: 'GET',
    }, 'Get User Messages');
  },

  getMessages: async (userId) => {
    return await apiRequestWithRetry(`/data/users/${userId}/messages`, {
      method: 'GET',
      // This is kept for backward compatibility
    }, 'Get Messages');
  },

  sendMessage: async (messageData) => {
    return await apiRequestWithRetry('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    }, 'Send Message');
  },

  // Group messaging (uses /api/data)
  sendGroupMessage: async (messageData) => {
    return await apiRequestWithRetry('/data/messages/group', {
      method: 'POST',
      body: JSON.stringify(messageData),
    }, 'Send Group Message');
  },

  // Group creation (uses /api/data)
  createMessageGroup: async (groupData) => {
    return await apiRequestWithRetry('/data/messages/group/create', {
      method: 'POST',
      body: JSON.stringify(groupData),
    }, 'Create Message Group');
  },

  markAsRead: async (messageId) => {
    return await apiRequestWithRetry(`/messages/${messageId}`, {
      method: 'PUT',
    }, 'Mark Message As Read');
  }
};

// Notification API
export const notificationAPI = {
  getNotifications: async (userId) => {
    // Prefer the real notifications router
    return await apiRequestWithRetry(`/notifications/user/${userId}`, {
      method: 'GET',
    }, 'Get Notifications');
  },

  // Alias used by DataContext
  getUserNotifications: async (userId) => {
    return await apiRequestWithRetry(`/notifications/user/${userId}`, {
      method: 'GET',
    }, 'Get User Notifications');
  },

  markAsRead: async (notificationId) => {
    return await apiRequestWithRetry(`/notifications/${notificationId}`, {
      method: 'PUT',
      body: JSON.stringify({ read: true }),
    }, 'Mark Notification As Read');
  },

  createNotification: async (notificationData) => {
    return await apiRequestWithRetry('/notifications', {
      method: 'POST',
      body: JSON.stringify(notificationData),
    }, 'Create Notification');

  },

  updateNotification: async (notificationId, notificationData) => {
    return await apiRequestWithRetry(`/notifications/${notificationId}`, {
      method: 'PUT',
      body: JSON.stringify(notificationData),
    }, 'Update Notification');
  },

  deleteNotification: async (notificationId) => {
    return await apiRequestWithRetry(`/notifications/${notificationId}`, {
      method: 'DELETE',
    }, 'Delete Notification');
  },

  markAllAsRead: async (userId) => {
    return await apiRequestWithRetry(`/notifications/user/${userId}/read-all`, {
      method: 'PUT',
    }, 'Mark All Notifications As Read');
  }
};

// Analytics API
export const analyticsAPI = {
  getStudentAnalytics: async (studentId) => {
    return await apiRequestWithRetry(`/data/users/${studentId}/analytics`, {
      method: 'GET',
    }, 'Get Student Analytics');
  },

  // Used by DataContext
  getUserAnalytics: async (userId, params = {}) => {
    const safeParams = Object.entries(params || {})
      .reduce((acc, [key, value]) => {
        if (value === undefined || value === null || value === '') return acc;
        acc[key] = value;
        return acc;
      }, {});

    const query = new URLSearchParams(safeParams).toString();
    const qs = query ? `?${query}` : '';

    return await apiRequestWithRetry(`/analytics/user/${userId}${qs}`, {
      method: 'GET',
    }, 'Get User Analytics');
  },

  getCourseAnalytics: async (courseId) => {
    return await apiRequestWithRetry(`/analytics/course/${courseId}`, {
      method: 'GET',
    }, 'Get Course Analytics');
  },

  getInstitutionAnalytics: async () => {
    return await apiRequestWithRetry('/analytics/institution', {
      method: 'GET',
    }, 'Get Institution Analytics');

  },

  createAnalytics: async (analyticsData) => {
    return await apiRequestWithRetry('/analytics', {
      method: 'POST',
      body: JSON.stringify(analyticsData),
    }, 'Create Analytics');
  },

  updateAnalytics: async (analyticsId, analyticsData) => {
    return await apiRequestWithRetry(`/analytics/${analyticsId}`, {
      method: 'PUT',
      body: JSON.stringify(analyticsData),
    }, 'Update Analytics');
  },

  deleteAnalytics: async (analyticsId) => {
    return await apiRequestWithRetry(`/analytics/${analyticsId}`, {
      method: 'DELETE',
    }, 'Delete Analytics');
  }
};

// Announcement API
export const announcementAPI = {
  getAnnouncements: async () => {
    return await apiRequestWithRetry('/announcements', {
      method: 'GET',
    }, 'Get Announcements');
  },

  getCourseAnnouncements: async (courseId) => {
    return await apiRequestWithRetry(`/announcements/course/${courseId}`, {
      method: 'GET',
    }, 'Get Course Announcements');
  },

  createAnnouncement: async (announcementData) => {
    return await apiRequestWithRetry('/announcements', {
      method: 'POST',
      body: JSON.stringify(announcementData),
    }, 'Create Announcement');
  },

  updateAnnouncement: async (announcementId, announcementData) => {
    return await apiRequestWithRetry(`/announcements/${announcementId}`, {
      method: 'PUT',
      body: JSON.stringify(announcementData),
    }, 'Update Announcement');
  },

  deleteAnnouncement: async (announcementId) => {
    return await apiRequestWithRetry(`/announcements/${announcementId}`, {
      method: 'DELETE',
    }, 'Delete Announcement');
  }
};

// Data API
export const dataAPI = {
  backupData: async () => {
    return await apiRequestWithRetry('/data/backup', {
      method: 'POST',
    }, 'Backup Data');
  },

  restoreData: async (backupId) => {
    return await apiRequestWithRetry(`/data/restore/${backupId}`, {
      method: 'POST',
    }, 'Restore Data');
  },

  getDataStatus: async () => {
    return await apiRequestWithRetry('/data/status', {
      method: 'GET',
    }, 'Get Data Status');
  }
};

export default {
  authAPI,
  userAPI,
  courseAPI,
  performanceAPI,
  announcementAPI,
  messageAPI,
  notificationAPI,
  analyticsAPI,
  dataAPI,
  setAuthToken,
  getAuthToken,
  clearAuthToken
};