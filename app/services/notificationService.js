import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { cacheService } from './cacheService';

// Check if we're running in Expo Go (limited notification support)
const isExpoGo = Constants?.appOwnership === 'expo';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Request notification permissions
export const requestNotificationPermissions = async () => {
  try {
    // Skip permission request in Expo Go as push notifications aren't supported
    if (isExpoGo) {
      console.log('Skipping notification permissions in Expo Go - push notifications not supported');
      return false;
    }
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get notification permissions');
      return false;
    }
    
    console.log('Notification permissions granted');
    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

// Check if notifications are enabled
export const areNotificationsEnabled = async () => {
  try {
    // In Expo Go, notifications are not supported
    if (isExpoGo) {
      return false;
    }
    
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error checking notification permissions:', error);
    return false;
  }
};

// Get notification preferences
export const getNotificationPreferences = async () => {
  try {
    const preferences = await cacheService.getCachedData('notification_preferences');
    // Return default preferences if none are cached
    return preferences || {
      assignment: true,
      grade: true,
      attendance: true,
      announcement: true,
      message: true,
      other: true,
    };
  } catch (error) {
    console.error('Error getting notification preferences:', error);
    // Return default preferences if there's an error
    return {
      assignment: true,
      grade: true,
      attendance: true,
      announcement: true,
      message: true,
      other: true,
    };
  }
};

// Set notification preferences
export const setNotificationPreferences = async (preferences) => {
  try {
    await cacheService.cacheData('notification_preferences', preferences);
    console.log('Notification preferences saved:', preferences);
    return true;
  } catch (error) {
    console.error('Error saving notification preferences:', error);
    return false;
  }
};

// Get notification token
export const getNotificationToken = async () => {
  try {
    // Skip token retrieval in Expo Go as push notifications aren't supported
    if (isExpoGo) {
      console.log('Skipping notification token in Expo Go - push notifications not supported');
      return null;
    }
    
    // Check if device supports notifications
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID, // You'll need to set this in your .env
    });
    
    console.log('Notification token:', token.data);
    return token.data;
  } catch (error) {
    console.error('Error getting notification token:', error);
    return null;
  }
};

// Schedule a local notification
export const scheduleLocalNotification = async (title, body, trigger = null) => {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        badge: 1,
      },
      trigger: trigger || {
        seconds: 1, // Show immediately if no trigger specified
      },
    });
    
    console.log('Scheduled notification with ID:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
};

// Show immediate notification
export const showImmediateNotification = async (title, body) => {
  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        badge: 1,
      },
      trigger: null, // Show immediately
    });
    
    console.log('Showing immediate notification with ID:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('Error showing immediate notification:', error);
    return null;
  }
};

// Cancel notification
export const cancelNotification = async (notificationId) => {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log('Cancelled notification with ID:', notificationId);
    return true;
  } catch (error) {
    console.error('Error cancelling notification:', error);
    return false;
  }
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('Cancelled all scheduled notifications');
    return true;
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
    return false;
  }
};

// Handle notification response (when user taps on notification)
export const handleNotificationResponse = (response) => {
  try {
    const { notification, actionIdentifier, userText } = response;
    console.log('Notification response:', {
      notification,
      actionIdentifier,
      userText,
    });
    
    // Handle navigation or other actions based on notification data
    if (notification.request.content.data) {
      const { screen, params } = notification.request.content.data;
      // In a real app, you would navigate to the appropriate screen
      console.log('Navigate to:', screen, 'with params:', params);
    }
    
    return response;
  } catch (error) {
    console.error('Error handling notification response:', error);
    return null;
  }
};

// Send push notification through backend
export const sendPushNotification = async (userId, title, body, data = {}) => {
  try {
    // Skip push notifications in Expo Go
    if (isExpoGo) {
      console.log('Skipping push notification in Expo Go - using local notification instead');
      const notificationId = await showImmediateNotification(title, body);
      return { success: true, notificationId };
    }
    
    // In a real implementation, you would send this to your backend
    // which would then use Expo's push notification service
    console.log('Sending push notification:', { userId, title, body, data });
    
    // For now, we'll just show a local notification
    const notificationId = await showImmediateNotification(title, body);
    return { success: true, notificationId };
  } catch (error) {
    console.error('Error sending push notification:', error);
    return { success: false, error: error.message };
  }
};

// Process notification for display
export const processNotificationForDisplay = async (notification) => {
  try {
    // Get user preferences for notification types
    const userPreferences = await getNotificationPreferences();
    
    // Check if user has disabled this type of notification
    if (userPreferences && userPreferences[notification.type] === false) {
      console.log('Notification type disabled by user:', notification.type);
      return { shouldShow: false, reason: 'User preference' };
    }
    
    // Format notification for display
    const formattedNotification = {
      id: notification.id,
      title: notification.title,
      body: notification.message,
      type: notification.type,
      timestamp: notification.createdAt,
      read: notification.read || false,
      data: {
        relatedId: notification.relatedId,
        userId: notification.userId,
      },
    };
    
    return { shouldShow: true, notification: formattedNotification };
  } catch (error) {
    console.error('Error processing notification for display:', error);
    return { shouldShow: true, notification }; // Show anyway if processing fails
  }
};

// Register for push notifications
export const registerForPushNotifications = async () => {
  try {
    // Skip in Expo Go
    if (isExpoGo) {
      console.log('Skipping push notification registration in Expo Go');
      return { success: false, message: 'Not supported in Expo Go' };
    }
    
    // Request permissions
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return { success: false, message: 'Permission denied' };
    }
    
    // Get token
    const token = await getNotificationToken();
    if (!token) {
      return { success: false, message: 'Failed to get token' };
    }
    
    // In a real app, you would send this token to your backend
    console.log('Successfully registered for push notifications with token:', token);
    return { success: true, token };
  } catch (error) {
    console.error('Error registering for push notifications:', error);
    return { success: false, error: error.message };
  }
};

// Default export to satisfy Expo Router requirements
export default {
  requestNotificationPermissions,
  areNotificationsEnabled,
  getNotificationPreferences,
  setNotificationPreferences,
  getNotificationToken,
  scheduleLocalNotification,
  showImmediateNotification,
  cancelNotification,
  cancelAllNotifications,
  handleNotificationResponse,
  sendPushNotification,
  processNotificationForDisplay,
  registerForPushNotifications
};