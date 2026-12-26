const { spawn } = require('child_process');
const path = require('path');

console.log('🔧 Starting Reportify Backend Server...');
console.log('📝 Backend API will be available at: http://localhost:5004');
console.log('📋 Press Ctrl+C to stop the server');

// Start the backend server
const backend = spawn('node', ['backend/server.js'], {
  cwd: __dirname,
  stdio: 'inherit' // This forwards all output to the parent process
});

backend.on('error', (err) => {
  console.error('❌ Failed to start backend:', err.message);
});

backend.on('close', (code) => {
  console.log(`Backend process exited with code ${code}`);
});