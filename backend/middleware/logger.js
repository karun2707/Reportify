const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Logging middleware to track user activities
const logger = async (req, res, next) => {
  const startTime = Date.now();
  
  // Capture the original res.json method to intercept responses
  const originalJson = res.json;
  
  res.json = function(data) {
    // Process the response and log user activity
    const duration = Date.now() - startTime;
    const userAgent = req.get('User-Agent') || 'Unknown';
    const ip = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || 
               (req.headers['x-forwarded-for'] ? req.headers['x-forwarded-for'].split(',')[0] : 'Unknown');
    
    // Extract user info if authenticated
    let userId = 'Anonymous';
    let userRole = 'Guest';
    
    // Check if there's a user in the request (from auth middleware)
    if (req.user && req.user._id) {
      userId = req.user._id;
      userRole = req.user.role || 'Unknown';
    } else {
      // Try to extract user info from token if present
      let token;
      if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
      ) {
        try {
          token = req.headers.authorization.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          userId = decoded.id;
          // We can't get role without DB query here, so we'll leave it as Unknown for now
          userRole = 'Authenticated';
        } catch (error) {
          // Token invalid, keep as Anonymous
        }
      }
    }
    
    // Log the request
    console.log(`\n📊 REQUEST LOG:`);
    console.log(`   🕐 Time: ${new Date().toISOString()}`);
    console.log(`   👤 User: ${userId} (${userRole})`);
    console.log(`   🌐 IP: ${ip}`);
    console.log(`   📱 Agent: ${userAgent.substring(0, 50)}...`);
    console.log(`   📍 Method: ${req.method}`);
    console.log(`   📄 Route: ${req.originalUrl}`);
    console.log(`   ⏱️  Duration: ${duration}ms`);
    console.log(`   📊 Status: ${res.statusCode}`);
    console.log(`   📝 Action: ${getActionDescription(req)}`);
    
    // For POST, PUT, PATCH requests, log relevant data (without sensitive info)
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
      const sanitizedBody = sanitizeRequestBody(req.body);
      if (Object.keys(sanitizedBody).length > 0) {
        console.log(`   📥 Payload:`, sanitizedBody);
      }
    }
    
    // Call the original json method
    return originalJson.call(this, data);
  };
  
  next();
};

// Helper function to describe the action based on the route
const getActionDescription = (req) => {
  const { method, originalUrl } = req;
  
  // Match routes to meaningful actions
  if (originalUrl.includes('/auth/login')) return 'User Login';
  if (originalUrl.includes('/auth/logout')) return 'User Logout';
  if (originalUrl.includes('/auth/register')) return 'User Registration';
  if (originalUrl.includes('/users') && method === 'GET') return 'View User Data';
  if (originalUrl.includes('/users') && method === 'POST') return 'Create User';
  if (originalUrl.includes('/users') && method === 'PUT') return 'Update User';
  if (originalUrl.includes('/users') && method === 'DELETE') return 'Delete User';
  if (originalUrl.includes('/courses') && method === 'GET') return 'View Course Data';
  if (originalUrl.includes('/courses') && method === 'POST') return 'Create Course';
  if (originalUrl.includes('/courses') && method === 'PUT') return 'Update Course';
  if (originalUrl.includes('/courses') && method === 'DELETE') return 'Delete Course';
  if (originalUrl.includes('/performances') && method === 'GET') return 'View Performance Data';
  if (originalUrl.includes('/performances') && method === 'PUT') return 'Update Performance';
  if (originalUrl.includes('/messages') && method === 'GET') return 'View Messages';
  if (originalUrl.includes('/messages') && method === 'POST') return 'Send Message';
  if (originalUrl.includes('/notifications') && method === 'GET') return 'View Notifications';
  if (originalUrl.includes('/notifications') && method === 'PUT') return 'Update Notification';
  if (originalUrl.includes('/analytics') && method === 'GET') return 'View Analytics';
  
  // Default action description
  return `${method} ${originalUrl}`;
};

// Helper function to sanitize request body (remove sensitive info)
const sanitizeRequestBody = (body) => {
  const sanitized = { ...body };
  
  // Remove sensitive fields
  const sensitiveFields = ['password', 'oldPassword', 'newPassword', 'confirmPassword', 'email', 'token'];
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  // Remove any fields that might contain authentication data
  Object.keys(sanitized).forEach(key => {
    if (typeof key === 'string' && 
        (key.toLowerCase().includes('auth') || 
         key.toLowerCase().includes('secret') || 
         key.toLowerCase().includes('key'))) {
      sanitized[key] = '[REDACTED]';
    }
  });
  
  return sanitized;
};

module.exports = logger;