// Unit tests for DataContext.js
import { act, render } from '@testing-library/react-native';
import DataProvider, { useData } from '../app/context/DataContext';

// Mock services
jest.mock('../app/services/apiService', () => ({
  userAPI: {
    getUserById: jest.fn(),
  },
  courseAPI: {
    getCourseById: jest.fn(),
    getUserCourses: jest.fn(),
  },
  performanceAPI: {
    getPerformance: jest.fn(),
    getStudentPerformances: jest.fn(),
  },
  announcementAPI: {
    getCourseAnnouncements: jest.fn(),
  },
  messageAPI: {
    getUserMessages: jest.fn(),
  },
  notificationAPI: {
    getUserNotifications: jest.fn(),
  },
}));

jest.mock('../app/services/cacheService', () => ({
  cacheService: {
    getCachedUserData: jest.fn(),
    getCachedCourseData: jest.fn(),
    getCachedPerformanceData: jest.fn(),
    getCachedAnnouncementData: jest.fn(),
    getCachedMessageData: jest.fn(),
    cacheUserData: jest.fn(),
    cacheCourseData: jest.fn(),
    cachePerformanceData: jest.fn(),
    cacheAnnouncementData: jest.fn(),
    cacheMessageData: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('../app/services/errorService', () => ({
  errorService: {
    handleApiError: jest.fn(),
    handleValidationErrors: jest.fn(),
    handleFormError: jest.fn(),
  },
}));

jest.mock('../app/services/validationService', () => ({
  validationService: {
    validatePerformance: jest.fn(),
    validateRequired: jest.fn(),
  },
}));

jest.mock('../app/services/offlineSyncService', () => ({
  offlineSyncService: {
    queueOperation: jest.fn(),
    getOfflineStatus: jest.fn(),
  },
}));

// Mock network status
jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn().mockResolvedValue({ isConnected: true }),
}));

// Test component to use the DataContext
const TestComponent = ({ children }) => (
  <DataProvider>
    {children}
  </DataProvider>
);

// Component that uses the DataContext
const ConsumerComponent = ({ renderFn }) => {
  const dataContext = useData();
  return renderFn(dataContext);
};

describe('DataContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserById', () => {
    it('should return cached user data when available', async () => {
      const mockCachedUser = { id: '1', name: 'John Doe' };
      require('../app/services/cacheService').cacheService.getCachedUserData.mockResolvedValue(mockCachedUser);
      
      const mockApiUser = { id: '1', name: 'John Doe', email: 'john@example.com' };
      require('../app/services/apiService').userAPI.getUserById.mockResolvedValue(mockApiUser);
      
      let result;
      await act(async () => {
        const { getByTestId } = render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getUserById('1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      // Since we're mocking, we need to await the actual function call
      const userResult = await result;
      expect(userResult).toEqual(mockCachedUser);
    });

    it('should fetch from API when no cached data', async () => {
      require('../app/services/cacheService').cacheService.getCachedUserData.mockResolvedValue(null);
      
      const mockUser = { id: '1', name: 'John Doe', email: 'john@example.com' };
      require('../app/services/apiService').userAPI.getUserById.mockResolvedValue(mockUser);
      require('../app/services/cacheService').cacheService.cacheUserData.mockResolvedValue(true);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getUserById('1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const userResult = await result;
      expect(userResult).toEqual(mockUser);
      expect(require('../app/services/apiService').userAPI.getUserById).toHaveBeenCalledWith('1');
    });
  });

  describe('getCourseById', () => {
    it('should return cached course data when available', async () => {
      const mockCachedCourse = { id: 'course1', name: 'Math 101' };
      require('../app/services/cacheService').cacheService.getCachedCourseData.mockResolvedValue(mockCachedCourse);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getCourseById('course1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const courseResult = await result;
      expect(courseResult).toEqual(mockCachedCourse);
    });

    it('should fetch from API when no cached data', async () => {
      require('../app/services/cacheService').cacheService.getCachedCourseData.mockResolvedValue(null);
      
      const mockCourse = { id: 'course1', name: 'Math 101', code: 'MATH101' };
      require('../app/services/apiService').courseAPI.getCourseById.mockResolvedValue(mockCourse);
      require('../app/services/cacheService').cacheService.cacheCourseData.mockResolvedValue(true);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getCourseById('course1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const courseResult = await result;
      expect(courseResult).toEqual(mockCourse);
      expect(require('../app/services/apiService').courseAPI.getCourseById).toHaveBeenCalledWith('course1');
    });
  });

  describe('getUserCourses', () => {
    it('should fetch user courses from API', async () => {
      const mockCourses = [
        { id: 'course1', name: 'Math 101' },
        { id: 'course2', name: 'Science 101' }
      ];
      require('../app/services/apiService').courseAPI.getUserCourses.mockResolvedValue(mockCourses);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getUserCourses('user1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const coursesResult = await result;
      expect(coursesResult).toEqual(mockCourses);
      expect(require('../app/services/apiService').courseAPI.getUserCourses).toHaveBeenCalledWith('user1');
    });
  });

  describe('getPerformance', () => {
    it('should return cached performance data when available', async () => {
      const mockCachedPerformance = { studentId: 'student1', courseId: 'course1', cat1: 85 };
      require('../app/services/cacheService').cacheService.getCachedPerformanceData.mockResolvedValue(mockCachedPerformance);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getPerformance('student1', 'course1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const performanceResult = await result;
      expect(performanceResult).toEqual(mockCachedPerformance);
    });

    it('should fetch from API when no cached data', async () => {
      require('../app/services/cacheService').cacheService.getCachedPerformanceData.mockResolvedValue(null);
      
      const mockPerformance = { studentId: 'student1', courseId: 'course1', cat1: 85, cat2: 90 };
      require('../app/services/apiService').performanceAPI.getPerformance.mockResolvedValue(mockPerformance);
      require('../app/services/cacheService').cacheService.cachePerformanceData.mockResolvedValue(true);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.getPerformance('student1', 'course1');
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const performanceResult = await result;
      expect(performanceResult).toEqual(mockPerformance);
      expect(require('../app/services/apiService').performanceAPI.getPerformance).toHaveBeenCalledWith('student1', 'course1');
    });
  });

  describe('createNotificationWithEmail', () => {
    it('should create notification with email flag', async () => {
      const mockNotification = { 
        id: 'n1', 
        userId: 'user1', 
        title: 'Test', 
        message: 'Test message',
        sendEmail: true
      };
      
      // Mock the API call
      require('../app/services/apiService').notificationAPI.createNotification.mockResolvedValue(mockNotification);
      
      let result;
      await act(async () => {
        render(
          <TestComponent>
            <ConsumerComponent
              renderFn={(context) => {
                result = context.createNotificationWithEmail({
                  userId: 'user1',
                  title: 'Test',
                  message: 'Test message'
                });
                return <div testID="consumer" />;
              }}
            />
          </TestComponent>
        );
      });
      
      const notificationResult = await result;
      expect(notificationResult).toEqual(mockNotification);
      expect(require('../app/services/apiService').notificationAPI.createNotification).toHaveBeenCalledWith(
        expect.objectContaining({ sendEmail: true })
      );
    });
  });
});