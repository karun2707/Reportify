// Characterization test for the courses router.
// Captures CURRENT behavior so the clean-architecture refactor can be proven
// to preserve it exactly. Mounts the real router on a throwaway Express app
// backed by an in-memory MongoDB.

const express = require('express');
const mongoose = require('mongoose');
const { installActors, agentAs } = require('./helpers/auth');
const { MongoMemoryServer } = require('mongodb-memory-server');

const Course = require('../models/Course');
const User = require('../models/User');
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
  a.use('/api/courses', require('../routes/courses'));
  return a;
};

const seed = async () => {
  await Course.deleteMany({});
  await User.deleteMany({});

  await User.create([
    { id: 't001', name: 'Jane Teacher', email: 'jane@example.com', role: 'teacher', password: 'secret1', department: 'CS' },
    { id: 's001', name: 'John Student', email: 'john@example.com', role: 'student', password: 'secret1', department: 'CS' },
    { id: 's002', name: 'Amy Student', email: 'amy@example.com', role: 'student', password: 'secret1', department: 'CS' },
  ]);

  await Course.create([
    { id: 'c001', code: 'CS101', name: 'Intro', semester: 'Fall', teacherId: 't001', department: 'CS', schedule: 'Mon', room: 'A1', studentIds: ['s001', 's002'], totalClasses: 40 },
    { id: 'c002', code: 'CS102', name: 'Data', semester: 'Fall', teacherId: 't001', department: 'CS', schedule: 'Tue', room: 'A2', studentIds: ['s001'], totalClasses: 40 },
  ]);
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  // Stub socket.io so emit() calls in the router don't throw.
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
  await seed();
});

describe('GET /api/courses', () => {
  it('returns all courses', async () => {
    const res = await api.get('/api/courses');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((c) => c.id).sort()).toEqual(['c001', 'c002']);
  });
});

describe('GET /api/courses/:id', () => {
  it('returns a course by id', async () => {
    const res = await api.get('/api/courses/c001');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('c001');
    expect(res.body.code).toBe('CS101');
  });

  it('404s for unknown course', async () => {
    const res = await api.get('/api/courses/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('GET /api/courses/user/:userId', () => {
  it('returns enrolled courses with teacher attached for a student', async () => {
    const res = await api.get('/api/courses/user/s001');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].teacher).toBeDefined();
    expect(res.body[0].teacher.id).toBe('t001');
  });

  it('returns taught courses with students attached for a teacher', async () => {
    const res = await api.get('/api/courses/user/t001');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].students).toBeDefined();
    const c001 = res.body.find((c) => c.id === 'c001');
    expect(c001.students.map((s) => s.id).sort()).toEqual(['s001', 's002']);
  });

  it('404s for unknown user', async () => {
    const res = await api.get('/api/courses/user/ghost');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });
});

describe('GET /api/courses/:id/students', () => {
  it('returns students enrolled in a course', async () => {
    const res = await api.get('/api/courses/c001/students');
    expect(res.status).toBe(200);
    expect(res.body.map((s) => s.id).sort()).toEqual(['s001', 's002']);
  });

  it('404s for unknown course', async () => {
    const res = await api.get('/api/courses/nope/students');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('POST /api/courses/:id/students', () => {
  it('adds a student and emits course_update', async () => {
    const res = await api.post('/api/courses/c002/students').send({ studentId: 's002' });
    expect(res.status).toBe(200);
    expect(res.body.studentIds.sort()).toEqual(['s001', 's002']);
    expect(emitted.some((e) => e.event === 'course_update')).toBe(true);
  });

  it('400s when studentId missing', async () => {
    const res = await api.post('/api/courses/c002/students').send({});
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('studentId is required');
  });

  it('404s for unknown course', async () => {
    const res = await api.post('/api/courses/nope/students').send({ studentId: 's001' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('DELETE /api/courses/:id/students/:studentId', () => {
  it('removes a student', async () => {
    const res = await api.delete('/api/courses/c001/students/s002');
    expect(res.status).toBe(200);
    expect(res.body.studentIds).toEqual(['s001']);
  });

  it('404s for unknown course', async () => {
    const res = await api.delete('/api/courses/nope/students/s001');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('POST /api/courses', () => {
  it('creates a course with a generated id', async () => {
    const payload = { code: 'CS200', name: 'Algos', semester: 'Spring', teacherId: 't001', department: 'CS', schedule: 'Wed', room: 'B1', studentIds: [], totalClasses: 30 };
    const res = await api.post('/api/courses').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('CS200');
    expect(res.body.id).toMatch(/^c\d+$/);
    expect(emitted.some((e) => e.event === 'course_update')).toBe(true);
  });
});

describe('PUT /api/courses/:id', () => {
  it('updates an existing course', async () => {
    const res = await api.put('/api/courses/c001').send({ room: 'Z9' });
    expect(res.status).toBe(200);
    expect(res.body.room).toBe('Z9');
  });

  it('404s for unknown course', async () => {
    const res = await api.put('/api/courses/nope').send({ room: 'Z9' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});

describe('DELETE /api/courses/:id', () => {
  it('deletes an existing course', async () => {
    const res = await api.delete('/api/courses/c002');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Course removed');
    const check = await Course.findOne({ id: 'c002' });
    expect(check).toBeNull();
  });

  it('404s for unknown course', async () => {
    const res = await api.delete('/api/courses/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Course not found');
  });
});
