// Auth routes: path + method -> controller. No business logic.
const express = require('express');
const authController = require('../controllers/authController');
const errorHandler = require('../middleware/errorHandler');
const { protect, selfByEmailOrAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/verify-2fa', authController.verifyTwoFactor);
// Managing 2FA requires being logged in as that account (or an admin).
router.post('/enable-2fa', protect, selfByEmailOrAdmin, authController.enableTwoFactor);
router.post('/confirm-2fa', protect, selfByEmailOrAdmin, authController.confirmTwoFactor);
router.post('/disable-2fa', protect, selfByEmailOrAdmin, authController.disableTwoFactor);
router.post('/new-backup-codes', protect, selfByEmailOrAdmin, authController.regenerateBackupCodes);

router.use(errorHandler);

module.exports = router;
