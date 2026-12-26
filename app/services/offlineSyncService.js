import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import apiService from './apiService';
import { errorService } from './errorService';

// Offline Sync Service Constants
const OFFLINE_CONSTANTS = {
  CACHE: {
    DEFAULT_TTL: 24 * 60 * 60 * 1000, // 24 hours
    QUEUE_KEY: 'offline_queue',
    STATUS_KEY: 'offline_status'
  },
  SYNC: {
    MAX_RETRIES: 3,
    RETRY_DELAY_BASE: 1000, // 1 second
    BATCH_SIZE: 10
  },
  NETWORK: {
    CHECK_INTERVAL: 5000 // 5 seconds
  }
};

// Offline synchronization service for handling data sync when offline
export const offlineSyncService = {
  // Initialize the service
  init: () => {
    // Subscribe to network state changes
    NetInfo.addEventListener(state => {
      if (state.isConnected) {
        // When connection is restored, attempt to sync queued operations
        offlineSyncService.syncQueuedOperations();
      }
    });
  },

  // Queue an operation for offline sync
  queueOperation: async (operation) => {
    try {
      // Get existing queue
      const queue = await offlineSyncService.getQueuedOperations();
      
      // Add new operation with metadata
      const queuedOperation = {
        id: Date.now() + Math.random(), // Simple unique ID
        ...operation,
        status: 'pending',
        createdAt: Date.now(),
        retries: 0
      };
      
      queue.push(queuedOperation);
      
      // Save updated queue
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY, JSON.stringify(queue));
      
      return queuedOperation;
    } catch (error) {
      console.warn('Error queuing operation:', error);
      throw error;
    }
  },

  // Get all queued operations
  getQueuedOperations: async () => {
    try {
      const queue = await AsyncStorage.getItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.warn('Error getting queued operations:', error);
      return [];
    }
  },

  // Update operation status
  updateOperationStatus: async (operationId, status, result = null, error = null) => {
    try {
      const queue = await offlineSyncService.getQueuedOperations();
      
      const updatedQueue = queue.map(op => {
        if (op.id === operationId) {
          return {
            ...op,
            status,
            result,
            error: error ? error.message : null,
            updatedAt: Date.now()
          };
        }
        return op;
      });
      
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY, JSON.stringify(updatedQueue));
      
      return true;
    } catch (error) {
      console.warn('Error updating operation status:', error);
      return false;
    }
  },

  // Remove completed operations
  cleanupCompletedOperations: async () => {
    try {
      const queue = await offlineSyncService.getQueuedOperations();
      
      // Keep only pending and failed operations
      const activeOperations = queue.filter(op => 
        op.status === 'pending' || op.status === 'failed'
      );
      
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY, JSON.stringify(activeOperations));
      
      return activeOperations.length;
    } catch (error) {
      console.warn('Error cleaning up completed operations:', error);
      return 0;
    }
  },

  // Sync queued operations when online
  syncQueuedOperations: async () => {
    try {
      // Check if we're online
      const networkState = await NetInfo.fetch();
      if (!networkState.isConnected) {
        return { success: false, message: 'No internet connection' };
      }
      
      // Get pending operations
      const queue = await offlineSyncService.getQueuedOperations();
      const pendingOperations = queue.filter(op => op.status === 'pending');
      
      if (pendingOperations.length === 0) {
        return { success: true, message: 'No pending operations' };
      }
      
      console.log(`Syncing ${pendingOperations.length} operations`);
      
      // Process operations in batches
      let successCount = 0;
      let failCount = 0;
      
      for (let i = 0; i < pendingOperations.length; i += OFFLINE_CONSTANTS.SYNC.BATCH_SIZE) {
        const batch = pendingOperations.slice(i, i + OFFLINE_CONSTANTS.SYNC.BATCH_SIZE);
        
        // Process each operation in the batch
        const batchResults = await Promise.allSettled(
          batch.map(async (operation) => {
            try {
              // Retry logic for failed operations
              let lastError;
              for (let attempt = 0; attempt <= OFFLINE_CONSTANTS.SYNC.MAX_RETRIES; attempt++) {
                try {
                  // Execute the operation based on its type
                  let result;
                  
                  switch (operation.type) {
                    case 'CREATE_USER':
                      result = await apiService.userAPI.createUser(operation.data);
                      break;
                    case 'UPDATE_USER':
                      result = await apiService.userAPI.updateUser(operation.userId, operation.data);
                      break;
                    case 'DELETE_USER':
                      result = await apiService.userAPI.deleteUser(operation.userId);
                      break;
                    case 'CREATE_COURSE':
                      result = await apiService.courseAPI.createCourse(operation.data);
                      break;
                    case 'UPDATE_COURSE':
                      result = await apiService.courseAPI.updateCourse(operation.courseId, operation.data);
                      break;
                    case 'DELETE_COURSE':
                      result = await apiService.courseAPI.deleteCourse(operation.courseId);
                      break;
                    case 'UPDATE_PERFORMANCE':
                      result = await apiService.performanceAPI.updatePerformance(
                        operation.studentId, 
                        operation.courseId, 
                        operation.data
                      );
                      break;
                    case 'CREATE_ANNOUNCEMENT':
                      result = await apiService.announcementAPI.createAnnouncement(operation.data);
                      break;
                    case 'UPDATE_ANNOUNCEMENT':
                      result = await apiService.announcementAPI.updateAnnouncement(
                        operation.announcementId, 
                        operation.data
                      );
                      break;
                    case 'DELETE_ANNOUNCEMENT':
                      result = await apiService.announcementAPI.deleteAnnouncement(operation.announcementId);
                      break;
                    case 'SEND_MESSAGE':
                      result = await apiService.messageAPI.sendMessage(operation.data);
                      break;
                    case 'CREATE_NOTIFICATION':
                      result = await apiService.notificationAPI.createNotification(operation.data);
                      break;
                    default:
                      throw new Error(`Unsupported operation type: ${operation.type}`);
                  }
                  
                  // If successful, update status and break retry loop
                  await offlineSyncService.updateOperationStatus(operation.id, 'completed', result);
                  successCount++;
                  return { success: true, operationId: operation.id };
                } catch (error) {
                  lastError = error;
                  
                  // Wait before retrying (exponential backoff)
                  if (attempt < OFFLINE_CONSTANTS.SYNC.MAX_RETRIES) {
                    const delay = Math.pow(2, attempt) * OFFLINE_CONSTANTS.SYNC.RETRY_DELAY_BASE;
                    await new Promise(resolve => setTimeout(resolve, delay));
                  }
                }
              }
              
              // If we've exhausted retries, mark as failed
              await offlineSyncService.updateOperationStatus(operation.id, 'failed', null, lastError);
              failCount++;
              return { success: false, operationId: operation.id, error: lastError };
            } catch (error) {
              // Handle unexpected errors
              await offlineSyncService.updateOperationStatus(operation.id, 'failed', null, error);
              failCount++;
              return { success: false, operationId: operation.id, error };
            }
          })
        );
        
        // Log batch results
        batchResults.forEach(result => {
          if (result.status === 'rejected') {
            console.warn('Batch operation failed:', result.reason);
          }
        });
      }
      
      // Clean up completed operations
      await offlineSyncService.cleanupCompletedOperations();
      
      return {
        success: true,
        message: `Sync completed: ${successCount} succeeded, ${failCount} failed`,
        successCount,
        failCount
      };
    } catch (error) {
      console.error('Error syncing queued operations:', error);
      errorService.handleApiError(error, 'syncQueuedOperations');
      return { success: false, message: error.message };
    }
  },

  // Cache data for offline use
  cacheData: async (key, data, ttl = OFFLINE_CONSTANTS.CACHE.DEFAULT_TTL) => { // 24 hours default
    try {
      const cacheEntry = {
        data,
        timestamp: Date.now(),
        expiry: Date.now() + ttl
      };
      
      await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(cacheEntry));
      return true;
    } catch (error) {
      console.warn('Error caching data:', error);
      return false;
    }
  },

  // Get cached data
  getCachedData: async (key) => {
    try {
      const cached = await AsyncStorage.getItem(`cache_${key}`);
      if (!cached) return null;
      
      const cacheEntry = JSON.parse(cached);
      
      // Check if expired
      if (Date.now() > cacheEntry.expiry) {
        await AsyncStorage.removeItem(`cache_${key}`);
        return null;
      }
      
      return cacheEntry.data;
    } catch (error) {
      console.warn('Error getting cached data:', error);
      return null;
    }
  },

  // Clear expired cache entries
  clearExpiredCache: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      
      let clearedCount = 0;
      
      for (const key of cacheKeys) {
        const cached = await AsyncStorage.getItem(key);
        if (cached) {
          const cacheEntry = JSON.parse(cached);
          if (Date.now() > cacheEntry.expiry) {
            await AsyncStorage.removeItem(key);
            clearedCount++;
          }
        }
      }
      
      return clearedCount;
    } catch (error) {
      console.warn('Error clearing expired cache:', error);
      return 0;
    }
  },

  // Clear all cache
  clearAllCache: async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      
      for (const key of cacheKeys) {
        await AsyncStorage.removeItem(key);
      }
      
      return true;
    } catch (error) {
      console.warn('Error clearing all cache:', error);
      return false;
    }
  },

  // Get offline status
  getOfflineStatus: async () => {
    try {
      const status = await AsyncStorage.getItem(OFFLINE_CONSTANTS.CACHE.STATUS_KEY);
      return status ? JSON.parse(status) : { enabled: false, since: null };
    } catch (error) {
      console.warn('Error getting offline status:', error);
      return { enabled: false, since: null };
    }
  },

  // Set offline status
  setOfflineStatus: async (enabled) => {
    try {
      const status = {
        enabled,
        since: enabled ? Date.now() : null
      };
      
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.STATUS_KEY, JSON.stringify(status));
      return true;
    } catch (error) {
      console.warn('Error setting offline status:', error);
      return false;
    }
  },

  // Enable offline mode manually
  enableOfflineMode: async () => {
    try {
      await offlineSyncService.setOfflineStatus(true);
      console.log('Offline mode enabled manually');
      return true;
    } catch (error) {
      console.warn('Error enabling offline mode:', error);
      return false;
    }
  },

  // Disable offline mode manually
  disableOfflineMode: async () => {
    try {
      await offlineSyncService.setOfflineStatus(false);
      console.log('Offline mode disabled manually');
      return true;
    } catch (error) {
      console.warn('Error disabling offline mode:', error);
      return false;
    }
  },

  // Get sync statistics
  getSyncStats: async () => {
    try {
      const queue = await offlineSyncService.getQueuedOperations();
      const status = await offlineSyncService.getOfflineStatus();
      const cachedKeys = await AsyncStorage.getAllKeys();
      const cacheKeys = cachedKeys.filter(key => key.startsWith('cache_'));
      
      // Count operations by status
      const pendingOps = queue.filter(op => op.status === 'pending').length;
      const completedOps = queue.filter(op => op.status === 'completed').length;
      const failedOps = queue.filter(op => op.status === 'failed').length;
      
      return {
        queuedOperations: queue.length,
        pendingOperations: pendingOps,
        completedOperations: completedOps,
        failedOperations: failedOps,
        offlineMode: status.enabled,
        offlineSince: status.since,
        cachedItems: cacheKeys.length
      };
    } catch (error) {
      console.warn('Error getting sync stats:', error);
      return {
        queuedOperations: 0,
        pendingOperations: 0,
        completedOperations: 0,
        failedOperations: 0,
        offlineMode: false,
        offlineSince: null,
        cachedItems: 0
      };
    }
  },

  // Clear all queued operations
  clearQueue: async () => {
    try {
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY, JSON.stringify([]));
      return true;
    } catch (error) {
      console.warn('Error clearing queue:', error);
      return false;
    }
  },

  // Retry failed operations
  retryFailedOperations: async () => {
    try {
      const queue = await offlineSyncService.getQueuedOperations();
      const failedOps = queue.filter(op => op.status === 'failed');
      
      // Reset retry count and status for failed operations
      const updatedQueue = queue.map(op => {
        if (op.status === 'failed') {
          return {
            ...op,
            status: 'pending',
            retries: 0
          };
        }
        return op;
      });
      
      await AsyncStorage.setItem(OFFLINE_CONSTANTS.CACHE.QUEUE_KEY, JSON.stringify(updatedQueue));
      
      // Attempt to sync the reset operations
      const result = await offlineSyncService.syncQueuedOperations();
      
      return {
        ...result,
        resetCount: failedOps.length
      };
    } catch (error) {
      console.warn('Error retrying failed operations:', error);
      return { success: false, message: error.message };
    }
  }
};

export default offlineSyncService;