const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const performanceRoutes = require('./routes/performances');
const announcementRoutes = require('./routes/announcements');
const messageRoutes = require('./routes/messages');
const notificationRoutes = require('./routes/notifications');
const analyticsRoutes = require('./routes/analytics');
const dataRoutes = require('./routes/data');

// Import middleware
const logger = require('./middleware/logger');

// Initialize app
const app = express();
const server = http.createServer(app);

// Import socket service
const { setIoInstance } = require('./services/socketService');

// Initialize Socket.IO with better configuration
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling'], // Support both transports
  pingTimeout: 60000,
  pingInterval: 25000,
  connectTimeout: 30000
});

// Set the IO instance in the service
setIoInstance(io);

// Rate limiting middleware
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests',
    message: 'Too many requests from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Increased limit to accommodate 2FA flows
  message: {
    error: 'Too many authentication attempts',
    message: 'Too many authentication attempts, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting
app.use(generalLimiter);

// Add logging middleware early in the middleware chain
app.use(logger);

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter);

// Socket.IO connection handling
const { getIoInstance } = require('./services/socketService');
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);
  
  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`📍 User ${socket.id} joined room ${room}`);
  });
  
  socket.on('send_message', (data) => {
    socket.to(data.room).emit('receive_message', data);
  });
  
  socket.on('course_update', (data) => {
    // Broadcast course updates to relevant users
    getIoInstance().emit('course_update', data);
  });
  
  socket.on('grade_update', (data) => {
    // Broadcast grade updates to relevant users
    getIoInstance().emit('grade_update', data);
  });
  
  socket.on('performance_update', (data) => {
    // Broadcast performance updates to relevant users
    getIoInstance().emit('performance_update', data);
  });
  
  socket.on('attendance_update', (data) => {
    // Broadcast attendance updates to relevant users
    getIoInstance().emit('attendance_update', data);
  });
  
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
  
  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error.message);
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/performances', performanceRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/data', dataRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Reportify Backend Server is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Database connection - Modified to use in-memory MongoDB for development
let mongoServer;

const connectDB = async () => {
  try {
    if (process.env.NODE_ENV === 'development') {
      // Use in-memory MongoDB for development
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      const conn = await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`In-memory MongoDB Connected: ${conn.connection.host}`);
      return mongoServer;
    } else {
      // Use regular MongoDB for production
      const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/reportify', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return null;
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
});

// Start server
const PORT = process.env.PORT || 5004;

// Connect to database and start server
const startServer = async () => {
  try {
    const mongoServer = await connectDB();
    
    // If in development mode, seed the database
    if (process.env.NODE_ENV === 'development') {
      console.log('Seeding database with sample data...');
      try {
        // Import and run the seed function
        const seedModule = require('./seed');
        // Call the seed function directly
        await seedModule.seedDataDirect();
        console.log('Database seeded successfully!');
      } catch (error) {
        console.error('Error seeding database:', error);
      }
    }
    
    // Start the server
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
      console.log(`📡 API available at http://192.168.1.7:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = { app };