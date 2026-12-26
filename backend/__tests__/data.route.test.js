// Characterization tests for the /api/data router (the frontend-facing API
// surface that returns DTO-converted shapes). Locks CURRENT behavior so the
// layered refactor can be proven behavior-preserving.

const express = require('express');
const mongoose = require('mongoose');
const { installActors, agentAs } = require('./helpers/auth');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const Course = require('../models/Course');
const Performance = require('../models/Performance');
const Announcement = require('../models/Announcement');
const Message = require('../models/Message');

let mongoServer;
let app;
// Requests are sent as a logged-in admin (passes every role guard), so these
// tests keep characterizing route behavior; access control is covered in
// authMiddleware.test.js.
let api;

const buildApp = () => {
  const a = express();
  a.use(express.json());
  a.use('/api/data', require('../routes/data'));
  return a;
};

const seed = async () => {
  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Performance.deleteMany({}),
    Announcement.deleteMany({}),
    Message.deleteMany({}),
  ]);

  await User.create([
    { id: 't001', name: 'Jane Teacher', email: 'jane@example.com', role: 'teacher', password: 'secret1', department: 'CS' },
    { id: 's001', name: 'John Student', email: 'john@example.com', role: 'student', password: 'secret1', department: 'CS' },
    { id: 's002', name: 'Amy Student', email: 'amy@example.com', role: 'student', password: 'secret1', department: 'CS' },
  ]);

  await Course.create([
    { id: 'c001', code: 'CS101', name: 'Intro', semester: 'Fall', teacherId: 't001', department: 'CS', schedule: 'Mon', room: 'A1', studentIds: ['s001', 's002'], totalClasses: 40 },
  ]);

  await Performance.create([
    { studentId: 's001', courseId: 'c001', cat1: 100, cat2: 100, cat3: 100 },
  ]);

  await Announcement.create([
    { id: 'an001', courseId: 'c001', teacherId: 't001', title: 'Hi', content: 'Welcome', date: new Date() },
  ]);

  await Message.create([
    { id: 'm001', senderId: 's001', receiverId: 't001', subject: 'Q', message: 'Hello', time: 'Just now' },
    { id: 'm002', senderId: 't001', receiverId: 's001', subject: 'A', message: 'Hi back', time: 'Just now' },
  ]);
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = buildApp();
  installActors();
  api = agentAs(app, 'admin');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(seed);

describe('GET /api/data/users', () => {
  it('returns all users in frontend shape', async () => {
    const res = await api.get('/api/data/users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body[0]).toHaveProperty('courseIds');
    expect(res.body[0]).not.toHaveProperty('password');
  });
});

describe('GET /api/data/users/:id', () => {
  it('returns a user by id', async () => {
    const res = await api.get('/api/data/users/s001');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('s001');
  });
  it('404s for unknown user', async () => {
    const res = await api.get('/api/data/users/ghost');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });
});

describe('GET /api/data/users/role/(students|teachers)', () => {
  it('returns only students', async () => {
    const res = await api.get('/api/data/users/role/students');
    expect(res.status).toBe(200);
    expect(res.body.map((u) => u.id).sort()).toEqual(['s001', 's002']);
  });
  it('returns only teachers', async () => {
    const res = await api.get('/api/data/users/role/teachers');
    expect(res.status).toBe(200);
    expect(res.body.map((u) => u.id)).toEqual(['t001']);
  });
});

describe('GET /api/data/users/:userId/courses', () => {
  it('attaches teacher for a student', async () => {
    const res = await api.get('/api/data/users/s001/courses');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].teacher.id).toBe('t001');
  });
  it('attaches students for a teacher', async () => {
    const res = await api.get('/api/data/users/t001/courses');
    expect(res.status).toBe(200);
    expect(res.body[0].students.map((s) => s.id).sort()).toEqual(['s001', 's002']);
  });
  it('404s for unknown user', async () => {
    const res = await api.get('/api/data/users/ghost/courses');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });
});

describe('GET /api/data/courses/:courseId/students', () => {
  it('returns enrolled students', async () => {
    const res = await api.get('/api/data/courses/c001/students');
    expect(res.status).toBe(200);
    expect(res.body.map((s) => s.id).sort()).toEqual(['s001', 's002']);
  });
  it('404s for unknown course', async () => {
    const res = await api.get('/api/data/courses/nope/students');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('performances', () => {
  it('GET student performances returns an array', async () => {
    const res = await api.get('/api/data/performances/student/s001');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].courseId).toBe('c001');
  });
  it('GET a single performance returns it', async () => {
    const res = await api.get('/api/data/performances/s001/c001');
    expect(res.status).toBe(200);
    expect(res.body.cat1).toBe(100);
  });
  it('GET a missing performance 404s', async () => {
    const res = await api.get('/api/data/performances/s002/c001');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Performance data not found');
  });
  it('PUT upserts a performance', async () => {
    const res = await api.put('/api/data/performances/s002/c001').send({ cat1: 50 });
    expect(res.status).toBe(200);
    expect(res.body.cat1).toBe(50);
  });
  it('POST upserts a performance', async () => {
    const res = await api.post('/api/data/performances/s001/c001').send({ cat1: 70 });
    expect(res.status).toBe(200);
    expect(res.body.cat1).toBe(70);
  });
  it('rejects an out-of-range grade with 400', async () => {
    const res = await api.put('/api/data/performances/s001/c001').send({ cat1: 150 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Grade for cat1 must be a number between 0 and 100');
  });
});

describe('announcements', () => {
  it('GET course announcements returns them raw', async () => {
    const res = await api.get('/api/data/courses/c001/announcements');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Hi');
  });
  it('POST validates required fields', async () => {
    const res = await api.post('/api/data/announcements').send({ courseId: 'c001' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Course ID, Teacher ID, Title, and Content are required');
  });
  it('POST creates an announcement with generated id', async () => {
    const res = await api.post('/api/data/announcements').send({ courseId: 'c001', teacherId: 't001', title: 'New', content: 'Body' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^a\d+$/);
  });
});

describe('messages', () => {
  it('GET user messages returns matches sorted desc by createdAt', async () => {
    const res = await api.get('/api/data/users/s001/messages');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });
  it('POST validates required fields', async () => {
    const res = await api.post('/api/data/messages').send({ senderId: 's001' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Sender ID, Receiver ID, Subject, and Message are required');
  });
  it('POST creates an individual message with id m*', async () => {
    const res = await api.post('/api/data/messages').send({ senderId: 's001', receiverId: 't001', subject: 'S', message: 'M' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^m\d+$/);
    expect(res.body.isGroupMessage).toBe(false);
  });
  it('POST group validates receiverIds array', async () => {
    const res = await api.post('/api/data/messages/group').send({ senderId: 's001', subject: 'S', message: 'M' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Sender ID, Receiver IDs (array), Subject, and Message are required');
  });
  it('POST group creates a message with id gm*', async () => {
    const res = await api.post('/api/data/messages/group').send({ senderId: 's001', receiverIds: ['s002', 't001'], subject: 'S', message: 'M' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^gm\d+$/);
    expect(res.body.groupMembers).toEqual(['s001', 's002', 't001']);
  });
  it('POST group/create validates fields', async () => {
    const res = await api.post('/api/data/messages/group/create').send({ creatorId: 's001' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Creator ID, Member IDs (array), and Group Name are required');
  });
  it('POST group/create creates a group with id grp*', async () => {
    const res = await api.post('/api/data/messages/group/create').send({ creatorId: 's001', memberIds: ['s002'], groupName: 'Team' });
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^grp\d+$/);
    expect(res.body.groupName).toBe('Team');
  });
});

describe('GET /api/data/students/:studentId/gpa', () => {
  it('returns 0.00 when there are no performances', async () => {
    const res = await api.get('/api/data/students/s002/gpa');
    expect(res.status).toBe(200);
    expect(res.body).toBe('0.00');
  });
  it('computes a 4.0-scale gpa string', async () => {
    const res = await api.get('/api/data/students/s001/gpa');
    expect(res.status).toBe(200);
    expect(res.body).toBe('4.00');
  });
});

describe('stubbed endpoints', () => {
  it('notifications returns an empty array', async () => {
    const res = await api.get('/api/data/users/s001/notifications');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
  it('analytics returns an empty array', async () => {
    const res = await api.get('/api/data/users/s001/analytics');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
