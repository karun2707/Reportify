import AsyncStorage from '@react-native-async-storage/async-storage';
import { InteractionManager, Platform } from 'react-native';

// Performance Service Constants
const PERFORMANCE_CONSTANTS = {
  BATCH_PROCESSING: {
    DEFAULT_SIZE: 50
  },
  NETWORK_OPTIMIZATION: {
    TIMEOUT_MS: 10000, // 10 seconds
    CACHE_MAX_AGE: 300, // 5 minutes
    CACHE_HEADER: 'max-age=300'
  },
  LIST_OPTIMIZATION: {
    INITIAL_RENDER: 10,
    MAX_PER_BATCH: 10,
    WINDOW_SIZE: 5
  },
  METRICS: {
    MAX_HISTORY: 1000
  }
};

// Performance monitoring and optimization service
export const performanceService = {
  // Configuration
  config: {
    enableLogging: true,
    enableProfiling: false,
    enableMetrics: true
  },

  // Metrics storage
  metrics: {
    apiCalls: [],
    componentMounts: [],
    memoryUsage: [],
    networkRequests: [],
    userInteractions: []
  },

  // Logger
  logger: {
    info: (message, data = {}) => {
      if (performanceService.config.enableLogging) {
        console.log(`[Performance] ${message}`, data);
      }
    },
    warn: (message, data = {}) => {
      if (performanceService.config.enableLogging) {
        console.warn(`[Performance] ${message}`, data);
      }
    },
    error: (message, data = {}) => {
      if (performanceService.config.enableLogging) {
        console.error(`[Performance] ${message}`, data);
      }
    },
    debug: (message, data = {}) => {
      if (performanceService.config.enableLogging && __DEV__) {
        console.debug(`[Performance] ${message}`, data);
      }
    }
  },

  // Storage utilities
  storage: {
    // Save logs
    saveLogs: async (logs) => {
      try {
        await AsyncStorage.setItem('performance_logs', JSON.stringify(logs));
        return true;
      } catch (error) {
        performanceService.logger.error('Error saving logs', { error });
        return false;
      }
    },
    
    // Get logs
    getLogs: async () => {
      try {
        const logs = await AsyncStorage.getItem('performance_logs');
        return logs ? JSON.parse(logs) : [];
      } catch (error) {
        // Return empty array if there's an error
        return [];
      }
    },
    
    // Clear logs
    clearLogs: async () => {
      try {
        await AsyncStorage.removeItem('performance_logs');
      } catch (error) {
        // Don't let storage errors break the app
        throw error;
      }
    },
    
    // Export logs
    exportLogs: async () => {
      try {
        const logs = await performanceService.storage.getLogs();
        return JSON.stringify(logs, null, 2);
      } catch (error) {
        throw error;
      }
    }
  },

  // Optimize list rendering with FlatList
  optimizeListProps: {
    initialNumToRender: PERFORMANCE_CONSTANTS.LIST_OPTIMIZATION.INITIAL_RENDER,
    maxToRenderPerBatch: PERFORMANCE_CONSTANTS.LIST_OPTIMIZATION.MAX_PER_BATCH,
    windowSize: PERFORMANCE_CONSTANTS.LIST_OPTIMIZATION.WINDOW_SIZE,
    removeClippedSubviews: Platform.OS === 'android', // Android specific optimization
  },

  // Debounce function to limit how often a function can be called
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Throttle function to limit how often a function can be called
  throttle: (func, limit) => {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Run heavy operations on InteractionManager to avoid blocking UI
  runAfterInteractions: (task) => {
    return new Promise((resolve) => {
      InteractionManager.runAfterInteractions(() => {
        const result = task();
        resolve(result);
      });
    });
  },

  // Track component mount times
  trackComponentMount: (componentName, mountTime) => {
    if (!performanceService.config.enableMetrics) return;
    
    // Store metric
    performanceService.metrics.componentMounts.push({
      component: componentName,
      mountTime,
      timestamp: Date.now()
    });
    
    // Keep only recent metrics
    if (performanceService.metrics.componentMounts.length > PERFORMANCE_CONSTANTS.METRICS.MAX_HISTORY) {
      performanceService.metrics.componentMounts.shift();
    }
    
    // Log mount time
    performanceService.logger.info('Component Mounted', {
      component: componentName,
      mountTime,
      unit: 'ms'
    });
  },

  // Track API calls
  trackApiCall: (operation, startTime, success, error = null) => {
    if (!performanceService.config.enableMetrics) return;
    
    const duration = Date.now() - startTime;
    
    // Store metric
    performanceService.metrics.apiCalls.push({
      operation,
      duration,
      success,
      error: error ? error.message : null,
      timestamp: Date.now()
    });
    
    // Keep only recent metrics
    if (performanceService.metrics.apiCalls.length > PERFORMANCE_CONSTANTS.METRICS.MAX_HISTORY) {
      performanceService.metrics.apiCalls.shift();
    }
    
    // Log API call
    performanceService.logger.info('API Call', {
      operation,
      duration,
      unit: 'ms',
      success,
      error: error ? error.message : undefined
    });
  },

  // Should component update optimization
  shouldComponentUpdate: (prevProps, nextProps) => {
    // Simple shallow comparison
    for (let key in nextProps) {
      if (nextProps[key] !== prevProps[key]) {
        return true; // Props changed, should update
      }
    }
    return false; // No props changed, skip update
  },

  // Memory efficient data processing
  processLargeData: async (data, batchSize = PERFORMANCE_CONSTANTS.BATCH_PROCESSING.DEFAULT_SIZE) => {
    // Process data in batches to avoid blocking the main thread
    const results = [];
    
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      const processedBatch = await performanceService.runAfterInteractions(() => {
        // Process batch here
        return batch.map(item => {
          // Example processing
          return {
            ...item,
            processed: true,
            processedAt: Date.now()
          };
        });
      });
      
      results.push(...processedBatch);
    }
    
    return results;
  },

  // Optimize network requests
  optimizeNetworkRequest: (url, options = {}) => {
    return {
      ...options,
      // Enable connection pooling
      agent: false,
      // Set appropriate timeouts
      timeout: PERFORMANCE_CONSTANTS.NETWORK_OPTIMIZATION.TIMEOUT_MS, // 10 seconds
      // Enable compression
      compress: true,
      // Cache control
      headers: {
        'Cache-Control': `max-age=${PERFORMANCE_CONSTANTS.NETWORK_OPTIMIZATION.CACHE_MAX_AGE}`, // Cache for 5 minutes
        ...options.headers
      }
    };
  },

  // Performance logging utility
  log: (message, data = {}) => {
    performanceService.logger.info(message, data);
  },

  // Track user interactions
  trackUserInteraction: (interactionType, target, additionalData = {}) => {
    // Store metric
    performanceService.metrics.userInteractions.push({
      type: interactionType,
      target,
      data: additionalData,
      timestamp: Date.now()
    });
    
    // Log interaction
    performanceService.logger.info('User Interaction', {
      type: interactionType,
      target,
      ...additionalData
    });
  },

  // Track network requests
  trackNetworkRequest: (url, method, startTime, status, size) => {
    const duration = Date.now() - startTime;
    
    // Store metric
    performanceService.metrics.networkRequests.push({
      url,
      method,
      duration,
      status,
      size,
      timestamp: Date.now()
    });
    
    // Log network request
    performanceService.logger.info('Network Request', {
      url,
      method,
      duration,
      unit: 'ms',
      status,
      size,
      unitSize: 'bytes'
    });
  },

  // Get performance metrics summary
  getMetricsSummary: () => {
    const summary = {
      totalApiCalls: performanceService.metrics.apiCalls.length,
      totalComponentMounts: performanceService.metrics.componentMounts.length,
      totalUserInteractions: performanceService.metrics.userInteractions.length,
      totalNetworkRequests: performanceService.metrics.networkRequests.length,
      averageApiCallDuration: 0,
      averageComponentMountTime: 0,
      errorRate: 0
    };
    
    // Calculate averages
    if (performanceService.metrics.apiCalls.length > 0) {
      const totalApiDuration = performanceService.metrics.apiCalls.reduce((sum, call) => sum + call.duration, 0);
      summary.averageApiCallDuration = totalApiDuration / performanceService.metrics.apiCalls.length;
      
      const failedCalls = performanceService.metrics.apiCalls.filter(call => !call.success).length;
      summary.errorRate = (failedCalls / performanceService.metrics.apiCalls.length) * 100;
    }
    
    if (performanceService.metrics.componentMounts.length > 0) {
      const totalMountTime = performanceService.metrics.componentMounts.reduce((sum, mount) => sum + mount.mountTime, 0);
      summary.averageComponentMountTime = totalMountTime / performanceService.metrics.componentMounts.length;
    }
    
    return summary;
  },

  // Clear metrics
  clearMetrics: () => {
    performanceService.metrics = {
      apiCalls: [],
      componentMounts: [],
      memoryUsage: [],
      networkRequests: [],
      userInteractions: []
    };
    
    performanceService.logger.info('Metrics Cleared');
  },

  // Profiling utilities
  profiler: {
    // Start profiling
    start: (name) => {
      if (!performanceService.config.enableProfiling) return null;
      
      const startTime = performance.now();
      performanceService.logger.debug(`Profile Start: ${name}`);
      
      return {
        name,
        startTime,
        end: () => {
          const endTime = performance.now();
          const duration = endTime - startTime;
          performanceService.logger.debug(`Profile End: ${name}`, {
            duration: duration.toFixed(2),
            unit: 'ms'
          });
          return duration;
        }
      };
    }
  }
};

export default performanceService;