// Notification routes: path + method -> controller. No business logic.
const express = require('express');
const notificationController = require('../controllers/notificationController');
const errorHandler = require('../middleware/errorHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

router.get('/user/:userId', notificationController.getUserNotifications);
router.get('/:id', notificationController.getNotificationById);

router.post('/', notificationController.createNotification);
router.put('/:id', notificationController.updateNotification);
router.delete('/:id', notificationController.deleteNotification);

router.put('/user/:userId/read-all', notificationController.markAllRead);

router.use(errorHandler);

module.exports = router;
