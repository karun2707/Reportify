// User routes: path + method -> controller. No business logic or data access.
const express = require('express');
const userController = require('../controllers/userController');
const errorHandler = require('../middleware/errorHandler');
const { protect, adminOnly, selfByParamOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in user.
router.use(protect);

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.put('/:id', selfByParamOrAdmin('id'), userController.updateUser);
router.delete('/:id', adminOnly, userController.deleteUser);
router.get('/role/students', userController.getStudents);
router.get('/role/teachers', userController.getTeachers);

router.use(errorHandler);

module.exports = router;
