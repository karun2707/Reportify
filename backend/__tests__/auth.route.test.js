// Characterization tests for the auth router (register, login, 2FA flows).
// Asserts the intended behavior of the layered auth slice, including the two
// 2FA bugs that were fixed in the bugfix pass:
//   1. POST /confirm-2fa now verifies the TOTP token correctly (the old
//      verify2AToken typo that always 500'd is gone).
//   2. Backup codes are bcrypt-hashed at rest and verified with bcrypt compare,
//      so a genuine plaintext code redeems against its stored hash.

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';

const express = require('express');
const mongoose = require('mongoose');
const { installActors, agentAs } = require('./helpers/auth');
const { authenticator } = require('otplib');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const securityService = require('../utils/securityService');

let mongoServer;
let app;
// Requests are sent as a logged-in admin (passes every role guard), so these
// tests keep characterizing route behavior; access control is covered in
// authMiddleware.test.js.
let api;

const buildApp = () => {
  const a = express();
  a.use(express.json());
  a.use('/api/auth', require('../routes/auth'));
  return a;
};

const STRONG_PASSWORD = 'Password1!';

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

beforeEach(async () => {
  await User.deleteMany({});
});

// ---------------------------------------------------------------- register
describe('POST /api/auth/register', () => {
  it('rejects a weak password with 400 and validation errors', async () => {
    const res = await api.post('/api/auth/register').send({
      name: 'Weak', email: 'weak@example.com', password: 'abc', role: 'student',
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Password does not meet requirements');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('rejects a duplicate email with 400', async () => {
    await User.create({ id: 's1', name: 'A', email: 'dup@example.com', role: 'student', password: STRONG_PASSWORD });
    const res = await api.post('/api/auth/register').send({
      name: 'B', email: 'dup@example.com', password: STRONG_PASSWORD, role: 'student',
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('User already exists');
  });

  it('creates a user and returns a token with a role-prefixed id', async () => {
    const res = await api.post('/api/auth/register').send({
      name: 'New Student', email: 'new@example.com', password: STRONG_PASSWORD,
      role: 'student', department: 'CS', rollNo: 'R1', year: '2',
    });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('new@example.com');
    expect(res.body.role).toBe('student');
    expect(res.body.department).toBe('CS');
    expect(res.body.year).toBe(2);
    expect(res.body.id).toMatch(/^s\d+$/);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.password).toBeUndefined();
  });
});

// ---------------------------------------------------------------- login
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await User.create({ id: 'u1', name: 'Login User', email: 'login@example.com', role: 'teacher', password: STRONG_PASSWORD, department: 'CS' });
  });

  it('returns user data and token for valid credentials (no 2FA)', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'login@example.com', password: STRONG_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('u1');
    expect(res.body.token).toBeDefined();
    expect(res.body.twoFactorRequired).toBeUndefined();
  });

  it('returns twoFactorRequired (no token) when 2FA is enabled', async () => {
    await User.updateOne({ id: 'u1' }, { twoFactorEnabled: true });
    const res = await api.post('/api/auth/login').send({ email: 'login@example.com', password: STRONG_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.twoFactorRequired).toBe(true);
    expect(res.body.message).toBe('2FA required');
    expect(res.body.token).toBeUndefined();
  });

  it('401s for a wrong password', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'login@example.com', password: 'WrongPass1!' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('401s for an unknown email', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'ghost@example.com', password: STRONG_PASSWORD });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});

// ---------------------------------------------------------------- verify-2fa
describe('POST /api/auth/verify-2fa', () => {
  it('401s for an unknown user', async () => {
    const res = await api.post('/api/auth/verify-2fa').send({ email: 'ghost@example.com', token: '123456' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid credentials');
  });

  it('accepts a matching backup code, consumes its hash, and returns a token', async () => {
    const hashA = await securityService.hashBackupCode('ABCD1234');
    const hashB = await securityService.hashBackupCode('EFGH5678');
    await User.create({ id: 'u2', name: 'TwoFA', email: '2fa@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorEnabled: true, twoFactorBackupCodes: [hashA, hashB] });
    const res = await api.post('/api/auth/verify-2fa').send({ email: '2fa@example.com', backupCode: 'ABCD1234' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    const reloaded = await User.findOne({ id: 'u2' });
    expect(reloaded.twoFactorBackupCodes).toEqual([hashB]);
  });

  it('401s for an invalid token', async () => {
    await User.create({ id: 'u3', name: 'TwoFA3', email: '2fa3@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorEnabled: true, twoFactorSecret: 'JBSWY3DPEHPK3PXP' });
    const res = await api.post('/api/auth/verify-2fa').send({ email: '2fa3@example.com', token: '000000' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid 2FA token or backup code');
  });
});

// ---------------------------------------------------------------- enable-2fa
describe('POST /api/auth/enable-2fa', () => {
  it('404s for an unknown user', async () => {
    const res = await api.post('/api/auth/enable-2fa').send({ email: 'ghost@example.com' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });

  it('generates and persists a secret', async () => {
    await User.create({ id: 'u4', name: 'Enable', email: 'enable@example.com', role: 'student', password: STRONG_PASSWORD });
    const res = await api.post('/api/auth/enable-2fa').send({ email: 'enable@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.secret).toBe('string');
    expect(typeof res.body.otpAuthUrl).toBe('string');
    const reloaded = await User.findOne({ id: 'u4' });
    expect(reloaded.twoFactorSecret).toBe(res.body.secret);
  });
});

// ---------------------------------------------------------------- confirm-2fa
describe('POST /api/auth/confirm-2fa', () => {
  it('404s for an unknown user', async () => {
    const res = await api.post('/api/auth/confirm-2fa').send({ email: 'ghost@example.com', token: '123456' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });

  it('400s for an invalid token', async () => {
    await User.create({ id: 'u5', name: 'Confirm', email: 'confirm@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorSecret: 'JBSWY3DPEHPK3PXP' });
    const res = await api.post('/api/auth/confirm-2fa').send({ email: 'confirm@example.com', token: '000000' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid token. Please try again.');
  });

  it('enables 2FA and returns backup codes for a valid token', async () => {
    const secret = 'JBSWY3DPEHPK3PXP';
    await User.create({ id: 'u5b', name: 'Confirm2', email: 'confirm2@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorSecret: secret });
    const token = authenticator.generate(secret);
    const res = await api.post('/api/auth/confirm-2fa').send({ email: 'confirm2@example.com', token });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.backupCodes)).toBe(true);
    expect(res.body.backupCodes.length).toBe(10);
    const reloaded = await User.findOne({ id: 'u5b' });
    expect(reloaded.twoFactorEnabled).toBe(true);
    // Stored codes are hashed, not the plaintext returned to the user.
    expect(reloaded.twoFactorBackupCodes).toHaveLength(10);
    expect(reloaded.twoFactorBackupCodes).not.toContain(res.body.backupCodes[0]);
  });
});

// ---------------------------------------------------------------- disable-2fa
describe('POST /api/auth/disable-2fa', () => {
  it('404s for an unknown user', async () => {
    const res = await api.post('/api/auth/disable-2fa').send({ email: 'ghost@example.com' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });

  it('clears 2FA state', async () => {
    await User.create({ id: 'u6', name: 'Disable', email: 'disable@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorEnabled: true, twoFactorSecret: 'SEC', twoFactorBackupCodes: ['X'] });
    const res = await api.post('/api/auth/disable-2fa').send({ email: 'disable@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const reloaded = await User.findOne({ id: 'u6' });
    expect(reloaded.twoFactorEnabled).toBe(false);
    expect(reloaded.twoFactorSecret).toBe('');
    expect(reloaded.twoFactorBackupCodes).toEqual([]);
  });
});

// ---------------------------------------------------------------- new-backup-codes
describe('POST /api/auth/new-backup-codes', () => {
  it('404s for an unknown user', async () => {
    const res = await api.post('/api/auth/new-backup-codes').send({ email: 'ghost@example.com' });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('User not found');
  });

  it('400s when 2FA is not enabled', async () => {
    await User.create({ id: 'u7', name: 'NoTwoFA', email: 'no2fa@example.com', role: 'student', password: STRONG_PASSWORD });
    const res = await api.post('/api/auth/new-backup-codes').send({ email: 'no2fa@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('2FA is not enabled for this user');
  });

  it('generates new backup codes when 2FA is enabled', async () => {
    await User.create({ id: 'u8', name: 'HasTwoFA', email: 'has2fa@example.com', role: 'student', password: STRONG_PASSWORD, twoFactorEnabled: true });
    const res = await api.post('/api/auth/new-backup-codes').send({ email: 'has2fa@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.backupCodes)).toBe(true);
    expect(res.body.backupCodes.length).toBe(10);
  });
});
