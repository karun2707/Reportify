// HTTP layer for auth: maps requests to authService, issues JWTs, shapes
// responses, and records request-scoped activity. No business rules or data
// access live here.
const authService = require('../services/authService');
const activityLog = require('../services/activityLogService');
const { generateToken } = require('../utils/tokenService');
const asyncHandler = require('../middleware/asyncHandler');

// Response shape returned on registration (no photo/courseIds).
const registeredBody = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  rollNo: user.rollNo,
  year: user.year,
  token: generateToken(user.id),
});

// Response shape for an authenticated session (login / verified 2FA).
const sessionBody = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  rollNo: user.rollNo,
  year: user.year,
  photo: user.photo,
  courseIds: user.courseIds,
  token: generateToken(user.id),
});

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  activityLog.logActivity(req, 'USER_REGISTERED', {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
  res.status(201).json(registeredBody(user));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);

  if (result.outcome === 'twoFactorRequired') {
    const { user } = result;
    activityLog.logActivity(req, 'LOGIN_2FA_REQUIRED', {
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      rollNo: user.rollNo,
      year: user.year,
      photo: user.photo,
      courseIds: user.courseIds,
      twoFactorRequired: true,
      message: '2FA required',
    });
  }

  if (result.outcome === 'authenticated') {
    activityLog.logLogin(req, result.user);
    return res.json(sessionBody(result.user));
  }

  activityLog.logFailedLogin(req, email);
  res.status(401).json({ message: 'Invalid email or password' });
});

const verifyTwoFactor = asyncHandler(async (req, res) => {
  const { email, token, backupCode } = req.body;
  const result = await authService.verifyTwoFactor(email, token, backupCode);

  if (result.outcome === 'authenticated') {
    activityLog.logLogin(req, result.user);
    return res.json(sessionBody(result.user));
  }

  activityLog.logFailedLogin(req, email);
  res.status(401).json({ message: 'Invalid 2FA token or backup code' });
});

const enableTwoFactor = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { user, secret, otpAuthUrl } = await authService.enableTwoFactor(email);
  activityLog.logActivity(req, '2FA_ENABLED', {
    userId: user._id,
    email: user.email,
  });
  res.json({
    success: true,
    secret,
    otpAuthUrl,
    message: '2FA setup initiated. Please scan the QR code with your authenticator app.',
  });
});

const confirmTwoFactor = asyncHandler(async (req, res) => {
  const { email, token } = req.body;
  const result = await authService.confirmTwoFactor(email, token);

  if (result.outcome === 'confirmed') {
    activityLog.logActivity(req, '2FA_CONFIRMED', {
      userId: result.user._id,
      email: result.user.email,
    });
    return res.json({
      success: true,
      backupCodes: result.backupCodes,
      message: '2FA successfully enabled',
    });
  }

  res.status(400).json({
    success: false,
    message: 'Invalid token. Please try again.',
  });
});

const disableTwoFactor = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await authService.disableTwoFactor(email);
  activityLog.logActivity(req, '2FA_DISABLED', {
    userId: user._id,
    email: user.email,
  });
  res.json({
    success: true,
    message: '2FA successfully disabled',
  });
});

const regenerateBackupCodes = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { user, backupCodes } = await authService.regenerateBackupCodes(email);
  activityLog.logActivity(req, 'BACKUP_CODES_GENERATED', {
    userId: user._id,
    email: user.email,
  });
  res.json({
    success: true,
    backupCodes,
    message: 'New backup codes generated',
  });
});

module.exports = {
  register,
  login,
  verifyTwoFactor,
  enableTwoFactor,
  confirmTwoFactor,
  disableTwoFactor,
  regenerateBackupCodes,
};
