// Auth business logic: registration, login, and 2FA flows. Knows nothing about
// Express, req/res, or activity logging. Outcomes that the HTTP layer must log
// differently (success vs. invalid credentials) are returned as tagged result
// objects rather than thrown, so the controller can attach request-scoped logs.
// Hard failures (unknown user, validation) are signalled via HttpError.
const authRepository = require('../repositories/authRepository');
const securityService = require('../utils/securityService');
const HttpError = require('../utils/HttpError');

const register = async (input) => {
  const sanitizedData = securityService.sanitizeUserData(input);
  const { name, email, password, role, department, rollNo, year } = sanitizedData;

  const passwordValidation = securityService.validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    throw new HttpError(400, 'Password does not meet requirements', passwordValidation.errors);
  }

  const userExists = await authRepository.findByEmail(email);
  if (userExists) throw new HttpError(400, 'User already exists');

  const user = await authRepository.create({
    id: `${role[0]}${Date.now()}`,
    name,
    email,
    password,
    role,
    department,
    rollNo,
    year,
  });
  if (!user) throw new HttpError(400, 'Invalid user data');

  return user;
};

const login = async (email, password) => {
  const user = await authRepository.findByEmail(email);

  if (user && (await user.matchPassword(password))) {
    if (user.twoFactorEnabled) {
      return { outcome: 'twoFactorRequired', user };
    }
    return { outcome: 'authenticated', user };
  }

  return { outcome: 'invalid', email };
};

const verifyTwoFactor = async (email, token, backupCode) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new HttpError(401, 'Invalid credentials');

  let isValid = false;

  if (backupCode) {
    // Backup codes are stored bcrypt-hashed, so compare the entered code against
    // each stored hash and, on a match, consume that hash.
    let matchedHash = null;
    for (const hashed of user.twoFactorBackupCodes) {
      if (await securityService.compareBackupCode(backupCode, hashed)) {
        matchedHash = hashed;
        break;
      }
    }
    if (matchedHash) {
      isValid = true;
      user.twoFactorBackupCodes = user.twoFactorBackupCodes.filter((c) => c !== matchedHash);
      await authRepository.save(user);
    }
  } else if (token) {
    isValid = securityService.verify2FAToken(user.twoFactorSecret, token);
  }

  if (isValid) return { outcome: 'authenticated', user };
  return { outcome: 'invalid', email };
};

const enableTwoFactor = async (email) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new HttpError(404, 'User not found');

  const { secret, otpAuthUrl } = securityService.generate2FASecret(email, user.name);
  user.twoFactorSecret = secret;
  await authRepository.save(user);

  return { user, secret, otpAuthUrl };
};

const confirmTwoFactor = async (email, token) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new HttpError(404, 'User not found');

  const isValid = securityService.verify2FAToken(user.twoFactorSecret, token);

  if (isValid) {
    const backupCodes = securityService.generateBackupCodes();
    const hashedBackupCodes = [];
    for (const code of backupCodes) {
      hashedBackupCodes.push(await securityService.hashBackupCode(code));
    }
    user.twoFactorEnabled = true;
    user.twoFactorBackupCodes = hashedBackupCodes;
    await authRepository.save(user);
    return { user, outcome: 'confirmed', backupCodes };
  }

  return { user, outcome: 'invalid' };
};

const disableTwoFactor = async (email) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new HttpError(404, 'User not found');

  user.twoFactorEnabled = false;
  user.twoFactorSecret = '';
  user.twoFactorBackupCodes = [];
  await authRepository.save(user);

  return user;
};

const regenerateBackupCodes = async (email) => {
  const user = await authRepository.findByEmail(email);
  if (!user) throw new HttpError(404, 'User not found');
  if (!user.twoFactorEnabled) {
    throw new HttpError(400, '2FA is not enabled for this user');
  }

  const backupCodes = securityService.generateBackupCodes();
  const hashedBackupCodes = [];
  for (const code of backupCodes) {
    hashedBackupCodes.push(await securityService.hashBackupCode(code));
  }
  user.twoFactorBackupCodes = hashedBackupCodes;
  await authRepository.save(user);

  return { user, backupCodes };
};

module.exports = {
  register,
  login,
  verifyTwoFactor,
  enableTwoFactor,
  confirmTwoFactor,
  disableTwoFactor,
  regenerateBackupCodes,
};
