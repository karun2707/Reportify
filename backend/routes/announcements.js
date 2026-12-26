// Announcement routes: path + method -> controller. No business logic.
const express = require('express');
const announcementController = require('../controllers/announcementController');
const errorHandler = require('../middleware/errorHandler');
const { protect, staffOnly } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

router.get('/', announcementController.getAllAnnouncements);
router.get('/course/:courseId', announcementController.getCourseAnnouncements);
router.get('/:id', announcementController.getAnnouncementById);

router.post('/', staffOnly, announcementController.createAnnouncement);
router.put('/:id', staffOnly, announcementController.updateAnnouncement);
router.delete('/:id', staffOnly, announcementController.deleteAnnouncement);

router.use(errorHandler);

module.exports = router;
