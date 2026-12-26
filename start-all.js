#!/usr/bin/env node

// Script to start both backend and frontend servers
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Reportify Development Environment...\n');

// Start backend server
console.log('🔧 Starting Backend Server...');
const backend = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit'
});

// Start frontend server
console.log('📱 Starting Frontend Server...');
const frontend = spawn('npx', ['expo', 'start'], {
  cwd: __dirname,
  stdio: 'inherit'
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down servers...');
  backend.kill();
  frontend.kill();
  process.exit(0);
});

// Handle errors
backend.on('error', (error) => {
  console.error('❌ Backend server error:', error);
});

frontend.on('error', (error) => {
  console.error('❌ Frontend server error:', error);
});

console.log('\n✅ Servers starting up...');
console.log('📝 Backend API will be available at: http://localhost:5004');
console.log('📝 Frontend will be available at: http://localhost:8081');
console.log('📋 Press Ctrl+C to stop both servers\n');