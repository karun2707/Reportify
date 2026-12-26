// Performance routes: path + method -> controller. No business logic.
const express = require('express');
const performanceController = require('../controllers/performanceController');
const errorHandler = require('../middleware/errorHandler');
const { protect, staffOnly } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

// Order matters: specific paths before the `/:studentId/:courseId` catch-all.
router.get('/', performanceController.getAllPerformances);
router.get('/student/:studentId', performanceController.getStudentPerformances);
router.get('/course/:courseId', performanceController.getCoursePerformances);
router.get('/:studentId/:courseId', performanceController.getPerformance);

router.post('/', staffOnly, performanceController.upsertPerformance);
router.put('/:studentId/:courseId', staffOnly, performanceController.updatePerformance);
router.delete('/:studentId/:courseId', staffOnly, performanceController.deletePerformance);

router.use(errorHandler);

module.exports = router;
