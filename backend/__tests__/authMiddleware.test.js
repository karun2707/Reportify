// Access-control tests: every API router requires a valid JWT, and the role
// guards (staff-only writes, admin-only user deletion / institution analytics,
// self-or-admin profile edits and 2FA management) reject the wrong callers.

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';

const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { setIoInstance } = require('../services/socketService');
const { ACTORS, installActors, bearer, tokenFor } = require('./helpers/auth');

let mongoServer;
let app;

const buildApp = () => {
  const a = express();
  a.use(express.json());
  a.use('/api/auth', require('../routes/auth'));
  a.use('/api/users', require('../routes/users'));
  a.use('/api/courses', require('../routes/courses'));
  a.use('/api/performances', require('../routes/performances'));
  a.use('/api/messages', require('../routes/messages'));
  a.use('/api/notifications', require('../routes/notifications'));
  a.use('/api/analytics', require('../routes/analytics'));
  a.use('/api/announcements', require('../routes/announcements'));
  a.use('/api/data', require('../routes/data'));
  return a;
};

const as = (role) => ({ Authorization: bearer(ACTORS[role].id) });
const send = (method, url, headers = {}, body) => {
  let r = request(app)[method](url).set(headers);
  if (body) r = r.send(body);
  return r;
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  setIoInstance({ emit: () => {} });
  installActors();
  app = buildApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await User.create({
    id: 's001',
    name: 'John',
    email: 'john@x.com',
    role: 'student',
    password: 'secret1',
  });
});

describe('protect', () => {
  const protectedRoutes = [
    ['get', '/api/users'],
    ['get', '/api/courses'],
    ['get', '/api/performances'],
    ['get', '/api/messages'],
    ['get', '/api/notifications/user/s001'],
    ['get', '/api/analytics/user/s001'],
    ['get', '/api/announcements'],
    ['get', '/api/data/users'],
    ['post', '/api/auth/enable-2fa'],
  ];

  it.each(protectedRoutes)('%s %s returns 401 without a token', async (method, url) => {
    const res = await send(method, url);
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Not authorized, no token');
  });

  it('rejects a non-Bearer authorization header', async () => {
    const res = await send('get', '/api/users', { Authorization: `Token ${tokenFor('s001')}` });
    expect(res.status).toBe(401);
  });

  it('rejects a token signed with the wrong secret', async () => {
    const forged = jwt.sign({ id: 's001' }, 'not-the-secret');
    const res = await send('get', '/api/users', { Authorization: `Bearer ${forged}` });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Not authorized, token invalid or expired');
  });

  it('rejects an expired token', async () => {
    const expired = jwt.sign({ id: 's001' }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await send('get', '/api/users', { Authorization: `Bearer ${expired}` });
    expect(res.status).toBe(401);
  });

  it('rejects a valid token for a user that no longer exists', async () => {
    const res = await send('get', '/api/users', { Authorization: bearer('deleted-user') });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Not authorized, user no longer exists');
  });

  it('accepts a token for a real database user', async () => {
    const res = await send('get', '/api/users', { Authorization: bearer('s001') });
    expect(res.status).toBe(200);
  });

  it('attaches req.user without password or 2FA secrets', async () => {
    const req = { headers: { authorization: bearer('s001') } };
    await new Promise((resolve, reject) =>
      protect(req, {}, (err) => (err ? reject(err) : resolve()))
    );
    expect(req.user.id).toBe('s001');
    expect(req.user.password).toBeUndefined();
    expect(req.user.twoFactorSecret).toBeUndefined();
    expect(req.user.twoFactorBackupCodes).toBeUndefined();
  });

  it('leaves login, register and verify-2fa public', async () => {
    for (const url of ['/api/auth/login', '/api/auth/register', '/api/auth/verify-2fa']) {
      const res = await send('post', url, {}, {});
      // May still fail validation / credentials, but never at the auth guard.
      expect(res.body.message || '').not.toMatch(/^Not authorized/);
    }
  });
});

describe('role guards', () => {
  const staffWrites = [
    ['post', '/api/courses', { name: 'X', code: 'X1' }],
    ['put', '/api/courses/c001', { name: 'Y' }],
    ['delete', '/api/courses/c001', null],
    ['post', '/api/courses/c001/students', { studentId: 's001' }],
    ['delete', '/api/courses/c001/students/s001', null],
    ['post', '/api/performances', { studentId: 's001', courseId: 'c001' }],
    ['put', '/api/performances/s001/c001', { grade: 'A' }],
    ['delete', '/api/performances/s001/c001', null],
    ['post', '/api/announcements', { title: 'T' }],
    ['put', '/api/announcements/a1', { title: 'T' }],
    ['delete', '/api/announcements/a1', null],
    ['post', '/api/analytics', { userId: 's001' }],
    ['put', '/api/analytics/x', {}],
    ['delete', '/api/analytics/x', null],
    ['put', '/api/data/performances/s001/c001', { grade: 'A' }],
    ['post', '/api/data/performances/s001/c001', { grade: 'A' }],
    ['post', '/api/data/announcements', { title: 'T' }],
  ];

  it.each(staffWrites)('student gets 403 on %s %s', async (method, url, body) => {
    const res = await send(method, url, as('student'), body);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Forbidden: insufficient role');
  });

  it.each(staffWrites)('teacher passes the guard on %s %s', async (method, url, body) => {
    const res = await send(method, url, as('teacher'), body);
    expect([401, 403]).not.toContain(res.status);
  });

  it('students can still read and send messages', async () => {
    expect((await send('get', '/api/courses', as('student'))).status).toBe(200);
    const msg = await send('post', '/api/messages', as('student'), {
      senderId: ACTORS.student.id,
      receiverId: 's001',
      content: 'hi',
    });
    expect([401, 403]).not.toContain(msg.status);
  });

  it('only admins can delete users', async () => {
    expect((await send('delete', '/api/users/s001', as('student'))).status).toBe(403);
    expect((await send('delete', '/api/users/s001', as('teacher'))).status).toBe(403);
    expect((await send('delete', '/api/users/s001', as('admin'))).status).toBe(200);
  });

  it('only admins can read institution analytics', async () => {
    expect((await send('get', '/api/analytics/institution', as('teacher'))).status).toBe(403);
    const res = await send('get', '/api/analytics/institution', as('admin'));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('users can update their own profile but not someone else\'s', async () => {
    const own = await send('put', '/api/users/s001', { Authorization: bearer('s001') }, { year: 3 });
    expect(own.status).toBe(200);
    expect(own.body.year).toBe(3);

    const other = await send('put', '/api/users/s001', as('student'), { year: 4 });
    expect(other.status).toBe(403);
    expect(other.body.message).toBe('Forbidden: you can only modify your own account');

    expect((await send('put', '/api/users/s001', as('admin'), { year: 4 })).status).toBe(200);
  });

  it('2FA management is limited to the account owner or an admin', async () => {
    const other = await send('post', '/api/auth/disable-2fa', as('student'), { email: 'john@x.com' });
    expect(other.status).toBe(403);

    const own = await send('post', '/api/auth/enable-2fa', { Authorization: bearer('s001') }, { email: 'JOHN@x.com' });
    expect([401, 403]).not.toContain(own.status);

    const admin = await send('post', '/api/auth/disable-2fa', as('admin'), { email: 'john@x.com' });
    expect([401, 403]).not.toContain(admin.status);
  });
});
