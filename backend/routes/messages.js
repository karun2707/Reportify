// Message routes: path + method -> controller. No business logic.
const express = require('express');
const messageController = require('../controllers/messageController');
const errorHandler = require('../middleware/errorHandler');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

router.get('/', messageController.getAllMessages);
router.get('/user/:userId', messageController.getUserMessages);
router.get('/:id', messageController.getMessageById);

router.post('/', messageController.createMessage);
router.put('/:id', messageController.updateMessage);
router.delete('/:id', messageController.deleteMessage);

router.use(errorHandler);

module.exports = router;
