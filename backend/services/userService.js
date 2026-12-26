// User business logic. No HTTP/socket knowledge.
const userRepository = require('../repositories/userRepository');
const HttpError = require('../utils/HttpError');

const getAllUsers = () => userRepository.findAll();

const getUserById = async (id) => {
  const user = await userRepository.findByBusinessId(id);
  if (!user) throw new HttpError(404, 'User not found');
  return user;
};

const updateUser = async (id, update) => {
  const existing = await userRepository.findByBusinessId(id);
  if (!existing) throw new HttpError(404, 'User not found');
  return userRepository.updateById(id, update);
};

const deleteUser = async (id) => {
  const existing = await userRepository.findByBusinessId(id);
  if (!existing) throw new HttpError(404, 'User not found');
  await userRepository.deleteById(id);
};

const getStudents = () => userRepository.findByRole('student');
const getTeachers = () => userRepository.findByRole('teacher');

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getStudents,
  getTeachers,
};
