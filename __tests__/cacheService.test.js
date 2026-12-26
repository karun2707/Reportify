// Unit tests for cacheService.js
import { cacheService } from '../app/services/cacheService';

// Mock AsyncStorage
const mockAsyncStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  getAllKeys: jest.fn(),
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: mockAsyncStorage.getItem,
  setItem: mockAsyncStorage.setItem,
  removeItem: mockAsyncStorage.removeItem,
  clear: mockAsyncStorage.clear,
  getAllKeys: mockAsyncStorage.getAllKeys,
}));

describe('Cache Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateKey', () => {
    it('should generate cache key with prefix and identifier', () => {
      const result = cacheService.generateKey('user_data_', '123');
      
      expect(result).toBe('user_data_123');
    });
  });

  describe('cacheUserData', () => {
    it('should cache user data with default TTL', async () => {
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await cacheService.cacheUserData('123', { name: 'John' });
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        'user_data_123',
        expect.stringContaining('"name":"John"')
      );
    });

    it('should cache user data with custom TTL', async () => {
      mockAsyncStorage.setItem.mockResolvedValue(undefined);
      
      const result = await cacheService.cacheUserData('123', { name: 'John' }, 7200000);
      
      expect(result).toBe(true);
    });

    it('should handle caching errors gracefully', async () => {
      mockAsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await cacheService.cacheUserData('123', { name: 'John' });
      
      expect(result).toBe(false);
    });
  });

  describe('getCachedUserData', () => {
    it('should return cached user data when not expired', async () => {
      const mockCachedData = {
        data: { name: 'John' },
        timestamp: Date.now(),
        expiry: Date.now() + 3600000
      };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCachedData));
      
      const result = await cacheService.getCachedUserData('123');
      
      expect(result).toEqual({ name: 'John' });
    });

    it('should return null when data is expired', async () => {
      const mockCachedData = {
        data: { name: 'John' },
        timestamp: Date.now() - 7200000,
        expiry: Date.now() - 3600000
      };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCachedData));
      mockAsyncStorage.removeItem.mockResolvedValue(undefined);
      
      const result = await cacheService.getCachedUserData('123');
      
      expect(result).toBeNull();
    });

    it('should return null when no cached data exists', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      
      const result = await cacheService.getCachedUserData('123');
      
      expect(result).toBeNull();
    });

    it('should return expired data when forceGet is true', async () => {
      const mockCachedData = {
        data: { name: 'John' },
        timestamp: Date.now() - 7200000,
        expiry: Date.now() - 3600000
      };
      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockCachedData));
      
      const result = await cacheService.getCachedUserData('123', true);
      
      expect(result).toEqual({ name: 'John' });
    });

    it('should handle errors gracefully', async () => {
      mockAsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await cacheService.getCachedUserData('123');
      
      expect(result).toBeNull();
    });
  });

  describe('removeItem', () => {
    it('should remove item from cache', async () => {
      mockAsyncStorage.removeItem.mockResolvedValue(undefined);
      
      const result = await cacheService.removeItem('test-key');
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('test-key');
    });

    it('should handle removal errors gracefully', async () => {
      mockAsyncStorage.removeItem.mockRejectedValue(new Error('Storage error'));
      
      const result = await cacheService.removeItem('test-key');
      
      expect(result).toBe(false);
    });
  });

  describe('clearCache', () => {
    it('should clear entire cache', async () => {
      mockAsyncStorage.clear.mockResolvedValue(undefined);
      
      const result = await cacheService.clearCache();
      
      expect(result).toBe(true);
      expect(mockAsyncStorage.clear).toHaveBeenCalled();
    });

    it('should handle clearing errors gracefully', async () => {
      mockAsyncStorage.clear.mockRejectedValue(new Error('Storage error'));
      
      const result = await cacheService.clearCache();
      
      expect(result).toBe(false);
    });
  });

  describe('getAllKeys', () => {
    it('should return all cache keys', async () => {
      const mockKeys = ['key1', 'key2', 'key3'];
      mockAsyncStorage.getAllKeys.mockResolvedValue(mockKeys);
      
      const result = await cacheService.getAllKeys();
      
      expect(result).toEqual(mockKeys);
    });

    it('should return empty array when error occurs', async () => {
      mockAsyncStorage.getAllKeys.mockRejectedValue(new Error('Storage error'));
      
      const result = await cacheService.getAllKeys();
      
      expect(result).toEqual([]);
    });
  });
});