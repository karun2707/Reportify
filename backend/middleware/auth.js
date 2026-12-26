// Authentication and authorization guards.
//
// protect          - requires a valid "Authorization: Bearer <jwt>" header and
//                    attaches the current user (without secrets) as req.user.
// authorize(roles) - only lets the listed roles through (use after protect).
// ownerOrRoles     - lets a user act on their own record, or the listed roles
//                    act on anyone's. `isOwner(req)` decides ownership.
//
// Failures are forwarded as HttpErrors so each router's errorHandler returns
// the usual { message } body with 401 / 403.
const jwt = require('jsonwebtoken');
const HttpError = require('../utils/HttpError');
const userRepository = require('../repositories/userRepository');

const readBearerToken = (req) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

const protect = async (req, res, next) => {
  try {
    const token = readBearerToken(req);
    if (!token) throw new HttpError(401, 'Not authorized, no token');

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new HttpError(401, 'Not authorized, token invalid or expired');
    }

    // Tokens carry the business id (e.g. "s001"), not the Mongo _id.
    const user = await userRepository.findPublicByBusinessId(decoded.id);
    if (!user) throw new HttpError(401, 'Not authorized, user no longer exists');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, 'Not authorized'));
  if (!roles.includes(req.user.role)) {
    return next(new HttpError(403, 'Forbidden: insufficient role'));
  }
  next();
};

const ownerOrRoles = (isOwner, ...roles) => (req, res, next) => {
  if (!req.user) return next(new HttpError(401, 'Not authorized'));
  if (roles.includes(req.user.role)) return next();
  if (isOwner(req)) return next();
  next(new HttpError(403, 'Forbidden: you can only modify your own account'));
};

// Common shortcuts.
const staffOnly = authorize('teacher', 'admin');
const adminOnly = authorize('admin');
const selfByParamOrAdmin = (param = 'id') =>
  ownerOrRoles((req) => String(req.params[param]) === String(req.user.id), 'admin');
const selfByEmailOrAdmin = ownerOrRoles(
  (req) => String(req.body.email || '').trim().toLowerCase() === req.user.email,
  'admin'
);

module.exports = {
  protect,
  authorize,
  ownerOrRoles,
  staffOnly,
  adminOnly,
  selfByParamOrAdmin,
  selfByEmailOrAdmin,
};
