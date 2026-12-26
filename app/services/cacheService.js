// Cache Service for Reportify Application
import AsyncStorage from '@react-native-async-storage/async-storage';

// Cache service with TTL (Time To Live) support
export const cacheService = {
  // Default TTL: 1 hour (in milliseconds)
  defaultTTL: 60 * 60 * 1000,

  // Generate cache key
  generateKey: (prefix, identifier) => {
    return `${prefix}${identifier}`;
  },

  // Generic cache data method
  cacheData: async (key, data, ttl = cacheService.defaultTTL) => {
    try {
      const cacheEntry = {
        data: data,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching data:', error);
      return false;
    }
  },

  // Generic get cached data method
  getCachedData: async (key, forceGet = false) => {
    try {
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached data:', error);
      return null;
    }
  },

  // Cache user data
  cacheUserData: async (userId, userData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('user_data_', userId);
      const cacheEntry = {
        data: userData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching user data:', error);
      return false;
    }
  },

  // Get cached user data
  getCachedUserData: async (userId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('user_data_', userId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached user data:', error);
      return null;
    }
  },

  // Cache course data
  cacheCourseData: async (courseId, courseData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('course_data_', courseId);
      const cacheEntry = {
        data: courseData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching course data:', error);
      return false;
    }
  },

  // Get cached course data
  getCachedCourseData: async (courseId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('course_data_', courseId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached course data:', error);
      return null;
    }
  },

  // Cache performance data
  cachePerformanceData: async (studentId, courseId, performanceData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('performance_data_', `${studentId}_${courseId}`);
      const cacheEntry = {
        data: performanceData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching performance data:', error);
      return false;
    }
  },

  // Get cached performance data
  getCachedPerformanceData: async (studentId, courseId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('performance_data_', `${studentId}_${courseId}`);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached performance data:', error);
      return null;
    }
  },

  // Cache announcement data
  cacheAnnouncementData: async (courseId, announcementData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('announcement_data_', courseId);
      const cacheEntry = {
        data: announcementData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching announcement data:', error);
      return false;
    }
  },

  // Get cached announcement data
  getCachedAnnouncementData: async (courseId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('announcement_data_', courseId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached announcement data:', error);
      return null;
    }
  },

  // Cache message data
  cacheMessageData: async (userId, messageData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('message_data_', userId);
      const cacheEntry = {
        data: messageData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching message data:', error);
      return false;
    }
  },

  // Get cached message data
  getCachedMessageData: async (userId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('message_data_', userId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached message data:', error);
      return null;
    }
  },

  // Cache courses for user
  cacheCoursesForUser: async (userId, coursesData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('user_courses_', userId);
      const cacheEntry = {
        data: coursesData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching courses for user:', error);
      return false;
    }
  },

  // Get cached courses for user
  getCachedCoursesForUser: async (userId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('user_courses_', userId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached courses for user:', error);
      return null;
    }
  },

  // Cache students for course
  cacheStudentsForCourse: async (courseId, studentsData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('course_students_', courseId);
      const cacheEntry = {
        data: studentsData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching students for course:', error);
      return false;
    }
  },

  // Get cached students for course
  getCachedStudentsForCourse: async (courseId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('course_students_', courseId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached students for course:', error);
      return null;
    }
  },

  // Cache all students (for admin)
  cacheAllStudents: async (studentsData, ttl = cacheService.defaultTTL) => {
    try {
      const key = 'all_students';
      const cacheEntry = {
        data: studentsData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching all students:', error);
      return false;
    }
  },

  // Get cached all students
  getCachedAllStudents: async (forceGet = false) => {
    try {
      const key = 'all_students';
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached all students:', error);
      return null;
    }
  },

  // Cache all teachers (for admin)
  cacheAllTeachers: async (teachersData, ttl = cacheService.defaultTTL) => {
    try {
      const key = 'all_teachers';
      const cacheEntry = {
        data: teachersData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching all teachers:', error);
      return false;
    }
  },

  // Get cached all teachers
  getCachedAllTeachers: async (forceGet = false) => {
    try {
      const key = 'all_teachers';
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached all teachers:', error);
      return null;
    }
  },

  // Cache all users (for admin)
  cacheAllUsers: async (usersData, ttl = cacheService.defaultTTL) => {
    try {
      const key = 'all_users';
      const cacheEntry = {
        data: usersData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching all users:', error);
      return false;
    }
  },

  // Get cached all users
  getCachedAllUsers: async (forceGet = false) => {
    try {
      const key = 'all_users';
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached all users:', error);
      return null;
    }
  },

  // Cache notifications for user
  cacheNotificationsForUser: async (userId, notificationsData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('user_notifications_', userId);
      const cacheEntry = {
        data: notificationsData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching notifications for user:', error);
      return false;
    }
  },

  // Get cached notifications for user
  getCachedNotificationsForUser: async (userId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('user_notifications_', userId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached notifications for user:', error);
      return null;
    }
  },

  // Cache analytics for user
  cacheAnalyticsForUser: async (userId, analyticsData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('user_analytics_', userId);
      const cacheEntry = {
        data: analyticsData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching analytics for user:', error);
      return false;
    }
  },

  // Get cached analytics for user
  getCachedAnalyticsForUser: async (userId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('user_analytics_', userId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached analytics for user:', error);
      return null;
    }
  },

  // Cache student performances
  cachePerformancesForStudent: async (studentId, performancesData, ttl = cacheService.defaultTTL) => {
    try {
      const key = cacheService.generateKey('student_performances_', studentId);
      const cacheEntry = {
        data: performancesData,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching performances for student:', error);
      return false;
    }
  },

  // Get cached performances for student
  getCachedPerformancesForStudent: async (studentId, forceGet = false) => {
    try {
      const key = cacheService.generateKey('student_performances_', studentId);
      const cached = await AsyncStorage.getItem(key);
      if (!cached) return null;

      const cacheEntry = JSON.parse(cached);
      
      // If forceGet is true, return data even if expired
      if (forceGet) {
        return cacheEntry.data;
      }
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached performances for student:', error);
      return null;
    }
  },

  // Remove item from cache
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn('Error removing item from cache:', error);
      return false;
    }
  },

  // Clear entire cache
  clearCache: async () => {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.warn('Error clearing cache:', error);
      return false;
    }
  },

  // Get all cache keys
  getAllKeys: async () => {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.warn('Error getting cache keys:', error);
      return [];
    }
  }
};

export default cacheService;