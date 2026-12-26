// Unit tests for notificationService.js
import { notificationService } from '../app/services/notificationService';

// Mock Expo Notifications
const mockScheduleNotificationAsync = jest.fn();
const mockGetPermissionsAsync = jest.fn();
const mockRequestPermissionsAsync = jest.fn();
const mockSetNotificationChannelAsync = jest.fn();
const mockGetExpoPushTokenAsync = jest.fn();
const mockCancelScheduledNotificationAsync = jest.fn();
const mockCancelAllScheduledNotificationsAsync = jest.fn();

jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: mockScheduleNotificationAsync,
  getPermissionsAsync: mockGetPermissionsAsync,
  requestPermissionsAsync: mockRequestPermissionsAsync,
  setNotificationChannelAsync: mockSetNotificationChannelAsync,
  getExpoPushTokenAsync: mockGetExpoPushTokenAsync,
  cancelScheduledNotificationAsync: mockCancelScheduledNotificationAsync,
  cancelAllScheduledNotificationsAsync: mockCancelAllScheduledNotificationsAsync,
  setNotificationHandler: jest.fn(),
}));

// Mock Platform
jest.mock('react-native', () => ({
  Platform: {
    OS: 'android',
  },
}));

// Mock cacheService
jest.mock('../app/services/cacheService', () => ({
  cacheService: {
    getCachedData: jest.fn(),
    cacheData: jest.fn(),
  },
}));

describe('Notification Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestNotificationPermissions', () => {
    it('should return true when permissions are already granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
      
      const result = await notificationService.requestNotificationPermissions();
      
      expect(result).toBe(true);
      expect(mockGetPermissionsAsync).toHaveBeenCalled();
      expect(mockRequestPermissionsAsync).not.toHaveBeenCalled();
    });

    it('should request permissions when not granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({ status: 'denied' });
      mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
      
      const result = await notificationService.requestNotificationPermissions();
      
      expect(result).toBe(true);
      expect(mockGetPermissionsAsync).toHaveBeenCalled();
      expect(mockRequestPermissionsAsync).toHaveBeenCalled();
    });

    it('should return false when permissions are denied', async () => {
      mockGetPermissionsAsync.mockResolvedValue({ status: 'denied' });
      mockRequestPermissionsAsync.mockResolvedValue({ status: 'denied' });
      
      const result = await notificationService.requestNotificationPermissions();
      
      expect(result).toBe(false);
    });

    it('should handle errors gracefully', async () => {
      mockGetPermissionsAsync.mockRejectedValue(new Error('Permission error'));
      
      const result = await notificationService.requestNotificationPermissions();
      
      expect(result).toBe(false);
    });
  });

  describe('getNotificationToken', () => {
    it('should set notification channel on Android and return token', async () => {
      mockGetExpoPushTokenAsync.mockResolvedValue({ data: 'test-token' });
      
      const result = await notificationService.getNotificationToken();
      
      expect(result).toBe('test-token');
      expect(mockSetNotificationChannelAsync).toHaveBeenCalledWith('default', {
        name: 'default',
        importance: 4,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
      expect(mockGetExpoPushTokenAsync).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      mockGetExpoPushTokenAsync.mockRejectedValue(new Error('Token error'));
      
      const result = await notificationService.getNotificationToken();
      
      expect(result).toBeNull();
    });
  });

  describe('scheduleLocalNotification', () => {
    it('should schedule notification with provided trigger', async () => {
      mockScheduleNotificationAsync.mockResolvedValue('notification-id');
      
      const result = await notificationService.scheduleLocalNotification(
        'Test Title',
        'Test Body',
        { seconds: 10 }
      );
      
      expect(result).toBe('notification-id');
      expect(mockScheduleNotificationAsync).toHaveBeenCalledWith({
        content: {
          title: 'Test Title',
          body: 'Test Body',
          sound: 'default',
          badge: 1,
        },
        trigger: { seconds: 10 },
      });
    });

    it('should schedule immediate notification when no trigger provided', async () => {
      mockScheduleNotificationAsync.mockResolvedValue('notification-id');
      
      const result = await notificationService.scheduleLocalNotification(
        'Test Title',
        'Test Body'
      );
      
      expect(result).toBe('notification-id');
      expect(mockScheduleNotificationAsync).toHaveBeenCalledWith({
        content: {
          title: 'Test Title',
          body: 'Test Body',
          sound: 'default',
          badge: 1,
        },
        trigger: {
          seconds: 1,
        },
      });
    });

    it('should handle errors gracefully', async () => {
      mockScheduleNotificationAsync.mockRejectedValue(new Error('Schedule error'));
      
      const result = await notificationService.scheduleLocalNotification(
        'Test Title',
        'Test Body'
      );
      
      expect(result).toBeNull();
    });
  });

  describe('showImmediateNotification', () => {
    it('should show immediate notification', async () => {
      mockScheduleNotificationAsync.mockResolvedValue('notification-id');
      
      const result = await notificationService.showImmediateNotification(
        'Test Title',
        'Test Body'
      );
      
      expect(result).toBe('notification-id');
      expect(mockScheduleNotificationAsync).toHaveBeenCalledWith({
        content: {
          title: 'Test Title',
          body: 'Test Body',
          sound: 'default',
          badge: 1,
        },
        trigger: null,
      });
    });

    it('should handle errors gracefully', async () => {
      mockScheduleNotificationAsync.mockRejectedValue(new Error('Schedule error'));
      
      const result = await notificationService.showImmediateNotification(
        'Test Title',
        'Test Body'
      );
      
      expect(result).toBeNull();
    });
  });

  describe('cancelNotification', () => {
    it('should cancel scheduled notification', async () => {
      mockCancelScheduledNotificationAsync.mockResolvedValue(undefined);
      
      const result = await notificationService.cancelNotification('test-id');
      
      expect(result).toBe(true);
      expect(mockCancelScheduledNotificationAsync).toHaveBeenCalledWith('test-id');
    });

    it('should handle errors gracefully', async () => {
      mockCancelScheduledNotificationAsync.mockRejectedValue(new Error('Cancel error'));
      
      const result = await notificationService.cancelNotification('test-id');
      
      expect(result).toBe(false);
    });
  });

  describe('cancelAllNotifications', () => {
    it('should cancel all scheduled notifications', async () => {
      mockCancelAllScheduledNotificationsAsync.mockResolvedValue(undefined);
      
      const result = await notificationService.cancelAllNotifications();
      
      expect(result).toBe(true);
      expect(mockCancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      mockCancelAllScheduledNotificationsAsync.mockRejectedValue(new Error('Cancel error'));
      
      const result = await notificationService.cancelAllNotifications();
      
      expect(result).toBe(false);
    });
  });

  describe('areNotificationsEnabled', () => {
    it('should return true when permissions are granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
      
      const result = await notificationService.areNotificationsEnabled();
      
      expect(result).toBe(true);
    });

    it('should return false when permissions are not granted', async () => {
      mockGetPermissionsAsync.mockResolvedValue({ status: 'denied' });
      
      const result = await notificationService.areNotificationsEnabled();
      
      expect(result).toBe(false);
    });

    it('should handle errors gracefully', async () => {
      mockGetPermissionsAsync.mockRejectedValue(new Error('Permission error'));
      
      const result = await notificationService.areNotificationsEnabled();
      
      expect(result).toBe(false);
    });
  });
});