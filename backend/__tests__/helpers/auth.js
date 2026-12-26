// Test helper: issue real JWTs for fixed test actors so route tests can pass
// the auth middleware without inserting extra users into the database (which
// would change the counts those tests assert on).
//
// installActors() makes userRepository.findPublicByBusinessId resolve the
// test actor ids; every other id still goes to the real database.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';

const jwt = require('jsonwebtoken');
const request = require('supertest');
const userRepository = require('../../repositories/userRepository');

const ACTORS = {
  admin: { id: 'test-admin', name: 'Test Admin', email: 'test-admin@test.local', role: 'admin' },
  teacher: { id: 'test-teacher', name: 'Test Teacher', email: 'test-teacher@test.local', role: 'teacher' },
  student: { id: 'test-student', name: 'Test Student', email: 'test-student@test.local', role: 'student' },
};
const ACTORS_BY_ID = Object.fromEntries(Object.values(ACTORS).map((a) => [a.id, a]));

const installActors = () => {
  const original = userRepository.findPublicByBusinessId;
  return jest
    .spyOn(userRepository, 'findPublicByBusinessId')
    .mockImplementation((id) =>
      ACTORS_BY_ID[id] ? Promise.resolve({ ...ACTORS_BY_ID[id] }) : original(id)
    );
};

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' });
const bearer = (id) => `Bearer ${tokenFor(id)}`;

// Supertest agent that sends the given actor's token on every request.
const agentAs = (app, role) =>
  request.agent(app).set('Authorization', bearer(ACTORS[role].id));

module.exports = { ACTORS, installActors, tokenFor, bearer, agentAs };
