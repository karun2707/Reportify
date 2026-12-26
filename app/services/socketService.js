import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';

// Define fallback socket URLs similar to API service
// If primary is localhost/127.0.0.1, de-prioritize it because it usually won't work on physical devices.
const PRIMARY_SOCKET_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace('/api', '') || 'http://192.168.1.7:5004';

const shouldDeprioritizePrimary = /localhost|127\.0\.0\.1/.test(PRIMARY_SOCKET_URL);

const SOCKET_FALLBACK_URLS = shouldDeprioritizePrimary
  ? [
      'http://192.168.1.7:5004',
      'http://localhost:5004',
      'http://10.0.2.2:5004', // Android emulator
      'http://host.docker.internal:5004', // Docker
    ]
  : [
      'http://192.168.1.7:5004',  // Primary as required by project specification
      'http://localhost:5004',
      'http://10.0.2.2:5004', // Android emulator
      'http://host.docker.internal:5004', // Docker
    ];

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.eventHandlers = new Map();
    this.currentSocketUrl = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.isConnecting = false; // Prevent multiple simultaneous connection attempts
  }

  // Attempt to connect to the first available socket URL
  async connect(userId) {
    // Prevent multiple simultaneous connection attempts
    if (this.isConnecting) {
      console.log('Socket connection already in progress, skipping duplicate attempt');
      return this.socket;
    }

    this.isConnecting = true;

    try {
      if (this.socket) {
        this.disconnect();
      }

      // Try connecting to each URL in sequence
      for (const url of SOCKET_FALLBACK_URLS) {
        try {
          console.log('Attempting to connect to socket:', url);
          this.currentSocketUrl = url;
          
          // Create socket connection with proper configuration
          this.socket = io(url, {
            transports: ['websocket', 'polling'], // Try both transports
            timeout: 5000, // Reduced timeout to prevent hanging
            reconnection: false, // Disable automatic reconnection to prevent infinite loops
            forceNew: true, // Create new connection each time
            autoConnect: true,
            secure: false, // Not using HTTPS
            rejectUnauthorized: false, // Allow self-signed certificates
            // Additional options to improve reliability
            upgrade: true,
            jsonp: false,
            withCredentials: false,
          });

          // Wait for connection or error with shorter timeout
          await this.waitForConnection(this.socket);
          console.log('Socket connected successfully to:', url);
          
          // Setup event listeners after successful connection
          this.setupEventListeners(userId);
          
          // Reset reconnect attempts on successful connection
          this.reconnectAttempts = 0;
          
          break; // Exit loop on success
        } catch (error) {
          console.debug(`Debug: Failed to connect to socket: ${url}`, error.message); // Changed to debug to reduce noise
          
          if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
          }
          
          // Continue to next URL
        }
      }

      // If no socket connected after trying all URLs
      if (!this.socket) {
        console.log('⚠️  Socket connection failed - app will continue without real-time updates'); // Changed to log instead of error
        
        // Implement graceful degradation - continue without socket connection
        // This prevents the app from crashing when socket connection fails
        this.isConnecting = false;
        return null;
      }

      this.isConnecting = false;
      return this.socket;
    } catch (error) {
      console.log('⚠️  Unexpected error during socket connection:', error.message); // Changed to log to reduce noise
      this.isConnecting = false;
      return null;
    }
  }

  // Setup event listeners after successful connection
  setupEventListeners(userId) {
    // Store user ID in AsyncStorage for persistence
    try {
      AsyncStorage.setItem('socket_user_id', userId).catch(err => {
        console.debug('Debug: Failed to store socket user ID:', err.message);
      });
    } catch (storageError) {
      console.debug('Debug: Failed to store socket user ID:', storageError.message);
    }

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.connected = true;
      this.emitEvent('connect');
      
      // Join user's room upon connection
      if (userId) {
        this.joinRoom(userId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.connected = false;
      this.emitEvent('disconnect', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.debug('Debug: Socket connection error:', error.message); // Changed to debug
      this.emitEvent('connect_error', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('Socket reconnected after', attemptNumber, 'attempts');
      this.reconnectAttempts = 0; // Reset on successful reconnection
      this.emitEvent('reconnect', attemptNumber);
    });

    this.socket.on('reconnect_failed', () => {
      console.debug('Debug: Socket reconnection failed'); // Changed to debug
      this.connected = false;
      this.emitEvent('reconnect_failed');
    });
  }

  // Helper function to wait for connection with timeout
  waitForConnection(socket) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Socket connection timeout'));
      }, 5000); // Reduced timeout

      const onConnect = () => {
        clearTimeout(timeout);
        socket.off('connect_error', onError);
        socket.off('connect_timeout', onTimeout);
        resolve();
      };

      const onError = (error) => {
        clearTimeout(timeout);
        socket.off('connect', onConnect);
        socket.off('connect_timeout', onTimeout);
        reject(error);
      };

      const onTimeout = () => {
        clearTimeout(timeout);
        socket.off('connect', onConnect);
        socket.off('connect_error', onError);
        reject(new Error('Socket connection timeout'));
      };

      socket.once('connect', onConnect);
      socket.once('connect_error', onError);
      socket.once('connect_timeout', onTimeout);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      this.currentSocketUrl = null;
    }
    this.isConnecting = false;
  }

  isConnected() {
    return this.connected && this.socket?.connected;
  }

  joinRoom(roomId) {
    if (this.socket) {
      this.socket.emit('join_room', roomId);
    }
  }

  leaveRoom(roomId) {
    if (this.socket) {
      this.socket.emit('leave_room', roomId);
    }
  }

  // Listen for incoming messages
  onMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_message', callback);
    }
  }

  // Send a message
  sendMessage(messageData) {
    if (this.socket) {
      this.socket.emit('send_message', messageData);
    }
  }

  // Listen for real-time updates to courses
  onCourseUpdate(callback) {
    if (this.socket) {
      this.socket.on('course_update', callback);
    }
  }

  // Emit course update
  emitCourseUpdate(courseData) {
    if (this.socket) {
      this.socket.emit('course_update', courseData);
    }
  }

  // Listen for real-time updates to grades
  onGradeUpdate(callback) {
    if (this.socket) {
      this.socket.on('grade_update', callback);
    }
  }

  // Emit grade update
  emitGradeUpdate(gradeData) {
    if (this.socket) {
      this.socket.emit('grade_update', gradeData);
    }
  }

  // Listen for real-time updates to attendance
  onAttendanceUpdate(callback) {
    if (this.socket) {
      this.socket.on('attendance_update', callback);
    }
  }

  // Emit attendance update
  emitAttendanceUpdate(attendanceData) {
    if (this.socket) {
      this.socket.emit('attendance_update', attendanceData);
    }
  }

  // Listen for real-time notifications
  onNotification(callback) {
    if (this.socket) {
      this.socket.on('notification', callback);
    }
  }

  // Listen for performance updates
  onPerformanceUpdate(callback) {
    if (this.socket) {
      this.socket.on('performance_update', callback);
    }
  }

  // Emit performance update
  emitPerformanceUpdate(performanceData) {
    if (this.socket) {
      this.socket.emit('performance_update', performanceData);
    }
  }

  // Add event listeners
  on(event, callback) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event).push(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  // Remove event listeners
  off(event, callback) {
    if (this.eventHandlers.has(event)) {
      const handlers = this.eventHandlers.get(event);
      const index = handlers.indexOf(callback);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }

    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Emit custom events
  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Internal method to emit events to registered handlers
  emitEvent(event, data) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).forEach(handler => {
        handler(data);
      });
    }
  }
}

const socketService = new SocketService();
export default socketService;