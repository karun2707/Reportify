// Characterization tests for the Phase 2 routers (users, performances,
// messages, analytics, announcements, notifications). Locks current behavior
// so the layered refactor can be proven behavior-preserving.

const express = require('express');
const mongoose = require('mongoose');
const { installActors, agentAs } = require('./helpers/auth');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const Performance = require('../models/Performance');
const Message = require('../models/Message');
const Analytics = require('../models/Analytics');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const { setIoInstance } = require('../services/socketService');

let mongoServer;
let app;
// Requests are sent as a logged-in admin (passes every role guard), so these
// tests keep characterizing route behavior; access control is covered in
// authMiddleware.test.js.
let api;
const emitted = [];

const buildApp = () => {
  const a = express();
  a.use(express.json());
  a.use('/api/users', require('../routes/users'));
  a.use('/api/performances', require('../routes/performances'));
  a.use('/api/messages', require('../routes/messages'));
  a.use('/api/analytics', require('../routes/analytics'));
  a.use('/api/announcements', require('../routes/announcements'));
  a.use('/api/notifications', require('../routes/notifications'));
  return a;
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  setIoInstance({ emit: (event, payload) => emitted.push({ event, payload }) });
  app = buildApp();
  installActors();
  api = agentAs(app, 'admin');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(async () => {
  emitted.length = 0;
  await Promise.all([
    User.deleteMany({}),
    Performance.deleteMany({}),
    Message.deleteMany({}),
    Analytics.deleteMany({}),
    Announcement.deleteMany({}),
    Notification.deleteMany({}),
  ]);
});

// ---------------------------------------------------------------- users
describe('users router', () => {
  beforeEach(async () => {
    await User.create([
      { id: 't001', name: 'Jane', email: 'jane@x.com', role: 'teacher', password: 'secret1' },
      { id: 's001', name: 'John', email: 'john@x.com', role: 'student', password: 'secret1' },
    ]);
  });

  it('GET / returns all users', async () => {
    const res = await api.get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('GET /:id returns a user, 404 when missing', async () => {
    expect((await api.get('/api/users/s001')).body.id).toBe('s001');
    const miss = await api.get('/api/users/ghost');
    expect(miss.status).toBe(404);
    expect(miss.body.message).toBe('User not found');
  });

  it('PUT /:id updates and emits user_update', async () => {
    const res = await api.put('/api/users/s001').send({ department: 'Math' });
    expect(res.status).toBe(200);
    expect(res.body.department).toBe('Math');
    expect(emitted.some((e) => e.event === 'user_update')).toBe(true);
  });

  it('PUT /:id 404 when missing', async () => {
    const res = await api.put('/api/users/ghost').send({ department: 'Math' });
    expect(res.status).toBe(404);
  });

  it('DELETE /:id removes, 404 when missing', async () => {
    expect((await api.delete('/api/users/s001')).body.message).toBe('User removed');
    expect((await api.delete('/api/users/ghost')).status).toBe(404);
  });

  it('GET /role/students and /role/teachers filter by role', async () => {
    expect((await api.get('/api/users/role/students')).body.map((u) => u.id)).toEqual(['s001']);
    expect((await api.get('/api/users/role/teachers')).body.map((u) => u.id)).toEqual(['t001']);
  });
});

// --------------------------------------------------------- performances
describe('performances router', () => {
  beforeEach(async () => {
    await Performance.create([
      { studentId: 's001', courseId: 'c001', cat1: 80 },
      { studentId: 's001', courseId: 'c002', cat1: 70 },
      { studentId: 's002', courseId: 'c001', cat1: 60 },
    ]);
  });

  it('GET / returns all', async () => {
    expect((await api.get('/api/performances')).body).toHaveLength(3);
  });

  it('GET /student/:id and /course/:id filter', async () => {
    expect((await api.get('/api/performances/student/s001')).body).toHaveLength(2);
    expect((await api.get('/api/performances/course/c001')).body).toHaveLength(2);
  });

  it('GET /:studentId/:courseId returns one, 404 when missing', async () => {
    expect((await api.get('/api/performances/s001/c001')).body.cat1).toBe(80);
    const miss = await api.get('/api/performances/s001/c999');
    expect(miss.status).toBe(404);
    expect(miss.body.message).toBe('Performance data not found');
  });

  it('POST / updates when exists (201) and emits', async () => {
    const res = await api.post('/api/performances').send({ studentId: 's001', courseId: 'c001', cat1: 99 });
    expect(res.status).toBe(201);
    expect(res.body.cat1).toBe(99);
    expect(emitted.some((e) => e.event === 'performance_update')).toBe(true);
  });

  it('POST / creates when new (201)', async () => {
    const res = await api.post('/api/performances').send({ studentId: 's003', courseId: 'c001', cat1: 50 });
    expect(res.status).toBe(201);
    expect(res.body.studentId).toBe('s003');
  });

  it('PUT /:studentId/:courseId updates, 404 when missing', async () => {
    expect((await api.put('/api/performances/s001/c001').send({ cat2: 88 })).body.cat2).toBe(88);
    expect((await api.put('/api/performances/s001/c999').send({ cat2: 88 })).status).toBe(404);
  });

  it('DELETE /:studentId/:courseId removes, 404 when missing', async () => {
    expect((await api.delete('/api/performances/s001/c001')).body.message).toBe('Performance data removed');
    expect((await api.delete('/api/performances/s001/c999')).status).toBe(404);
  });
});

// -------------------------------------------------------------- messages
describe('messages router', () => {
  beforeEach(async () => {
    await Message.create([
      { id: 'm001', senderId: 's001', receiverId: 't001', subject: 'Hi', message: 'Hello', time: 'Just now' },
      { id: 'm002', senderId: 't001', receiverId: 's002', subject: 'Yo', message: 'Hey', time: 'Just now' },
    ]);
  });

  it('GET / returns all', async () => {
    expect((await api.get('/api/messages')).body).toHaveLength(2);
  });

  it('GET /user/:userId returns sent or received', async () => {
    expect((await api.get('/api/messages/user/s001')).body.map((m) => m.id)).toEqual(['m001']);
  });

  it('GET /:id returns one, 404 when missing', async () => {
    expect((await api.get('/api/messages/m001')).body.subject).toBe('Hi');
    expect((await api.get('/api/messages/ghost')).status).toBe(404);
  });

  it('POST / creates with generated id and emits receive_message', async () => {
    const res = await api.post('/api/messages').send({ senderId: 's001', receiverId: 't001', subject: 'New', message: 'Body' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^m\d+$/);
    expect(res.body.time).toBe('Just now');
    expect(emitted.some((e) => e.event === 'receive_message')).toBe(true);
  });

  it('PUT /:id updates, 404 when missing', async () => {
    expect((await api.put('/api/messages/m001').send({ readBy: ['t001'] })).body.readBy).toEqual(['t001']);
    expect((await api.put('/api/messages/ghost').send({})).status).toBe(404);
  });

  it('DELETE /:id removes, 404 when missing', async () => {
    expect((await api.delete('/api/messages/m001')).body.message).toBe('Message removed');
    expect((await api.delete('/api/messages/ghost')).status).toBe(404);
  });
});

// ------------------------------------------------------------- analytics
describe('analytics router', () => {
  beforeEach(async () => {
    await Analytics.create([
      { id: 'a001', userId: 's001', type: 'student_performance', data: { gpa: 3.5 }, period: 'monthly' },
      { id: 'a002', userId: 's001', type: 'attendance', data: { pct: 90 }, period: 'weekly' },
    ]);
  });

  it('GET /user/:userId returns sorted, filterable by query', async () => {
    expect((await api.get('/api/analytics/user/s001')).body).toHaveLength(2);
    expect((await api.get('/api/analytics/user/s001?type=attendance')).body).toHaveLength(1);
  });

  it('GET /:id returns one, 404 when missing', async () => {
    expect((await api.get('/api/analytics/a001')).body.id).toBe('a001');
    expect((await api.get('/api/analytics/ghost')).status).toBe(404);
  });

  it('POST / creates with generated id', async () => {
    const res = await api.post('/api/analytics').send({ userId: 's002', type: 'attendance', data: { pct: 1 } });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^a\d+$/);
  });

  it('PUT /:id updates, 404 when missing', async () => {
    expect((await api.put('/api/analytics/a001').send({ period: 'semester' })).body.period).toBe('semester');
    expect((await api.put('/api/analytics/ghost').send({})).status).toBe(404);
  });

  it('DELETE /:id removes, 404 when missing', async () => {
    expect((await api.delete('/api/analytics/a001')).body.message).toBe('Analytics data removed');
    expect((await api.delete('/api/analytics/ghost')).status).toBe(404);
  });

  it('GET /course/:courseId returns empty stub', async () => {
    const res = await api.get('/api/analytics/course/c001');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  // /institution is registered before /:id (it used to be shadowed by /:id
  // and 404). It is an admin-only stub that returns an empty list.
  it('GET /institution returns empty stub', async () => {
    const res = await api.get('/api/analytics/institution');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

// --------------------------------------------------------- announcements
describe('announcements router', () => {
  beforeEach(async () => {
    await Announcement.create([
      { id: 'an001', courseId: 'c001', teacherId: 't001', title: 'T1', content: 'C1', date: new Date() },
      { id: 'an002', courseId: 'c002', teacherId: 't001', title: 'T2', content: 'C2', date: new Date() },
    ]);
  });

  it('GET / returns all', async () => {
    expect((await api.get('/api/announcements')).body).toHaveLength(2);
  });

  it('GET /course/:courseId filters', async () => {
    expect((await api.get('/api/announcements/course/c001')).body.map((a) => a.id)).toEqual(['an001']);
  });

  it('GET /:id returns one, 404 when missing', async () => {
    expect((await api.get('/api/announcements/an001')).body.title).toBe('T1');
    expect((await api.get('/api/announcements/ghost')).status).toBe(404);
  });

  it('POST / creates with generated id', async () => {
    const res = await api.post('/api/announcements').send({ courseId: 'c001', teacherId: 't001', title: 'New', content: 'Body' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^a\d+$/);
  });

  it('PUT /:id updates, 404 when missing', async () => {
    expect((await api.put('/api/announcements/an001').send({ title: 'Z' })).body.title).toBe('Z');
    expect((await api.put('/api/announcements/ghost').send({})).status).toBe(404);
  });

  it('DELETE /:id removes, 404 when missing', async () => {
    expect((await api.delete('/api/announcements/an001')).body.message).toBe('Announcement removed');
    expect((await api.delete('/api/announcements/ghost')).status).toBe(404);
  });
});

// --------------------------------------------------------- notifications
describe('notifications router', () => {
  beforeEach(async () => {
    await Notification.create([
      { id: 'n001', userId: 's001', title: 'N1', message: 'M1', type: 'grade', read: false },
      { id: 'n002', userId: 's001', title: 'N2', message: 'M2', type: 'message', read: false },
    ]);
  });

  it('GET /user/:userId returns user notifications', async () => {
    expect((await api.get('/api/notifications/user/s001')).body).toHaveLength(2);
  });

  it('GET /:id returns one, 404 when missing', async () => {
    expect((await api.get('/api/notifications/n001')).body.title).toBe('N1');
    expect((await api.get('/api/notifications/ghost')).status).toBe(404);
  });

  it('POST / creates with generated id (no email)', async () => {
    const res = await api.post('/api/notifications').send({ userId: 's002', title: 'New', message: 'Body', type: 'other' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^n\d+$/);
  });

  it('PUT /:id updates, 404 when missing', async () => {
    expect((await api.put('/api/notifications/n001').send({ read: true })).body.read).toBe(true);
    expect((await api.put('/api/notifications/ghost').send({})).status).toBe(404);
  });

  it('DELETE /:id removes, 404 when missing', async () => {
    expect((await api.delete('/api/notifications/n001')).body.message).toBe('Notification removed');
    expect((await api.delete('/api/notifications/ghost')).status).toBe(404);
  });

  it('PUT /user/:userId/read-all marks all read', async () => {
    const res = await api.put('/api/notifications/user/s001/read-all');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('All notifications marked as read');
    const remaining = await Notification.find({ userId: 's001', read: false });
    expect(remaining).toHaveLength(0);
  });
});
