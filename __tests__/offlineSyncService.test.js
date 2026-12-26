// Unit tests for offlineSyncService.js
import { offlineSyncService } from '../app/services/offlineSyncService';

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: mockAsyncStorage.getItem,
  setItem: mockAsyncStorage.setItem,
  removeItem: mockAsyncStorage.removeItem,
  getAllKeys: mockAsyncStorage.getAllKeys,
}));

// Mock Network
const mockGetNetworkStateAsync = jest.fn();

jest.mock('expo-network', () => ({
  getNetworkStateAsync: mockGetNetworkStateAsync,
}));

describe('Offline Sync Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('init', () => {
    it('should initialize offline service successfully', async () => {
      mockGetNetworkStateAsync.mockResolvedValue({ isConnected: true });
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await offlineSyncService.init();
      
      expect(result).toBe(true);
      expect(mockGetNetworkStateAsync).toHaveBeenCalled();
    });

    it('should handle initialization errors gracefully', async () => {
      mockGetNetworkStateAsync.mockRejectedValue(new Error('Network error'));
      
      const result = await offlineSyncService.init();
      
      expect(result).toBe(false);
    });
  });

  describe('queueOperation', () => {
    it('should add operation to queue successfully', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const operation = {
        type: 'UPDATE_PERFORMANCE',
        studentId: 'student1',
        courseId: 'course1',
        data: { cat1: 85 }
      };
      
      const result = await offlineSyncService.queueOperation(operation);
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.getItem).toHaveBeenCalledWith('offline_queue');
      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should handle queuing errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const operation = {
        type: 'UPDATE_PERFORMANCE',
        studentId: 'student1',
        courseId: 'course1',
        data: { cat1: 85 }
      };
      
      const result = await offlineSyncService.queueOperation(operation);
      
      expect(result).toBe(false);
    });
  });

  describe('getQueuedOperations', () => {
    it('should return queued operations', async () => {
      const mockQueue = [
        { id: '1', type: 'UPDATE_PERFORMANCE', timestamp: Date.now() }
      ];
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockQueue));
      
      const result = await offlineSyncService.getQueuedOperations();
      
      expect(result).toEqual(mockQueue);
    });

    it('should return empty array when no queue exists', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      
      const result = await offlineSyncService.getQueuedOperations();
      
      expect(result).toEqual([]);
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.getQueuedOperations();
      
      expect(result).toEqual([]);
    });
  });

  describe('removeOperation', () => {
    it('should remove operation from queue', async () => {
      const mockQueue = [
        { id: '1', type: 'UPDATE_PERFORMANCE' },
        { id: '2', type: 'SEND_MESSAGE' }
      ];
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockQueue));
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await offlineSyncService.removeOperation('1');
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        'offline_queue',
        JSON.stringify([{ id: '2', type: 'SEND_MESSAGE' }])
      );
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.removeOperation('1');
      
      expect(result).toBe(false);
    });
  });

  describe('cacheData', () => {
    it('should cache data with default TTL', async () => {
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await offlineSyncService.cacheData('test-key', { data: 'test' });
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        'cache_test-key',
        expect.stringContaining('"data":"test"')
      );
    });

    it('should handle caching errors gracefully', async () => {
      mockAsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.cacheData('test-key', { data: 'test' });
      
      expect(result).toBe(false);
    });
  });

  describe('getCachedData', () => {
    it('should return cached data when not expired', async () => {
      const mockCachedData = {
        data: { test: 'data' },
        timestamp: Date.now(),
        expiry: Date.now() + 3600000 // 1 hour in future
      };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCachedData));
      
      const result = await offlineSyncService.getCachedData('test-key');
      
      expect(result).toEqual({ test: 'data' });
    });

    it('should return null when data is expired', async () => {
      const mockCachedData = {
        data: { test: 'data' },
        timestamp: Date.now() - 7200000, // 2 hours ago
        expiry: Date.now() - 3600000 // 1 hour ago
      };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCachedData));
      mockAsyncStorage.removeItem.mockResolvedValue(undefined);
      
      const result = await offlineSyncService.getCachedData('test-key');
      
      expect(result).toBeNull();
      expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('cache_test-key');
    });

    it('should return null when no cached data exists', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      
      const result = await offlineSyncService.getCachedData('test-key');
      
      expect(result).toBeNull();
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.getCachedData('test-key');
      
      expect(result).toBeNull();
    });
  });

  describe('getOfflineStatus', () => {
    it('should return offline status', async () => {
      const mockStatus = { enabled: true, since: Date.now() };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockStatus));
      
      const result = await offlineSyncService.getOfflineStatus();
      
      expect(result).toEqual(mockStatus);
    });

    it('should return default status when none exists', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      
      const result = await offlineSyncService.getOfflineStatus();
      
      expect(result).toEqual({ enabled: false, since: null });
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.getOfflineStatus();
      
      expect(result).toEqual({ enabled: false, since: null });
    });
  });

  describe('setOfflineStatus', () => {
    it('should set offline status', async () => {
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await offlineSyncService.setOfflineStatus(true);
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        'offline_status',
        expect.stringContaining('"enabled":true')
      );
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await offlineSyncService.setOfflineStatus(true);
      
      expect(result).toBe(false);
    });
  });
});