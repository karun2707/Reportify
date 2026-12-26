// Analytics routes: path + method -> controller. No business logic.
const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const errorHandler = require('../middleware/errorHandler');
const { protect, staffOnly, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

// Registration order preserved from the original: `/:id` is declared before
// `/institution`, so `/institution` is intentionally shadowed by `/:id`
// (matches prior behavior). Do not reorder without intending a behavior change.
// /institution must be registered before /:id, otherwise /:id captures it.
router.get('/institution', adminOnly, analyticsController.getInstitutionAnalytics);
router.get('/user/:userId', analyticsController.getUserAnalytics);
router.get('/:id', analyticsController.getAnalyticsById);
router.post('/', staffOnly, analyticsController.createAnalytics);
router.put('/:id', staffOnly, analyticsController.updateAnalytics);
router.delete('/:id', staffOnly, analyticsController.deleteAnalytics);
router.get('/course/:courseId', analyticsController.getCourseAnalytics);

router.use(errorHandler);

module.exports = router;
