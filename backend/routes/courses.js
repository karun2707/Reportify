// Course routes: path + method -> controller. No business logic or data access.
const express = require('express');
const courseController = require('../controllers/courseController');
const errorHandler = require('../middleware/errorHandler');
const { protect, staffOnly } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

// Order matters: specific paths before the `/:id` catch-all.
router.get('/', courseController.getAllCourses);
router.get('/user/:userId', courseController.getCoursesForUser);
router.get('/:id/students', courseController.getCourseStudents);
router.get('/:id', courseController.getCourseById);

router.post('/', staffOnly, courseController.createCourse);
router.post('/:id/students', staffOnly, courseController.addStudent);

router.put('/:id', staffOnly, courseController.updateCourse);

router.delete('/:id/students/:studentId', staffOnly, courseController.removeStudent);
router.delete('/:id', staffOnly, courseController.deleteCourse);

// Scoped error handler: preserves this router's existing response contract.
router.use(errorHandler);

module.exports = router;
