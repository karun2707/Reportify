// JWT issuance. Isolated here so the rest of the auth layers stay free of
// token/secret concerns.
const jwt = require('jsonwebtoken');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

module.exports = { generateToken };
