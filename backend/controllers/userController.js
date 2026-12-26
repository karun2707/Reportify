// HTTP layer for users. No business rules or data access.
const userService = require('../services/userService');
const { emitUserUpdate } = require('../events/userEvents');
const asyncHandler = require('../middleware/asyncHandler');

const getAllUsers = asyncHandler(async (req, res) => {
  res.json(await userService.getAllUsers());
});

const getUserById = asyncHandler(async (req, res) => {
  res.json(await userService.getUserById(req.params.id));
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  emitUserUpdate(user);
  res.json(user);
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.json({ message: 'User removed' });
});

const getStudents = asyncHandler(async (req, res) => {
  res.json(await userService.getStudents());
});

const getTeachers = asyncHandler(async (req, res) => {
  res.json(await userService.getTeachers());
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getStudents,
  getTeachers,
};
