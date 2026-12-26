// Course business logic. Knows nothing about HTTP, Express, or sockets.
// Orchestrates repositories and enforces domain rules; signals known failures
// via HttpError so the HTTP layer can translate them into responses.
const courseRepository = require('../repositories/courseRepository');
const userRepository = require('../repositories/userRepository');
const HttpError = require('../utils/HttpError');

const getAllCourses = () => courseRepository.findAll();

const getCourseById = async (id) => {
  const course = await courseRepository.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
};

// Returns the resolved user plus their courses enriched with the related party
// (teacher for students, students for teachers).
const getCoursesForUser = async (userId) => {
  const user = await userRepository.findByBusinessId(userId);
  if (!user) throw new HttpError(404, 'User not found');

  let courses = [];
  if (user.role === 'student') {
    courses = await courseRepository.findByStudent(user.id);
  } else if (user.role === 'teacher') {
    courses = await courseRepository.findByTeacher(user.id);
  }

  const detailedCourses = await Promise.all(
    courses.map(async (course) => {
      if (user.role === 'student') {
        const teacher = await userRepository.findByBusinessId(course.teacherId);
        return { ...course.toObject(), teacher };
      }
      if (user.role === 'teacher') {
        const students = await userRepository.findByBusinessIds(course.studentIds);
        return { ...course.toObject(), students };
      }
      return course;
    })
  );

  return { user, courses: detailedCourses };
};

const getCourseStudents = async (courseId) => {
  const course = await courseRepository.findById(courseId);
  if (!course) throw new HttpError(404, 'Course not found');
  const students = await userRepository.findByBusinessIds(course.studentIds);
  return { course, students };
};

const addStudent = async (courseId, studentId) => {
  if (!studentId) throw new HttpError(400, 'studentId is required');
  const course = await courseRepository.addStudent(courseId, studentId);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
};

const removeStudent = async (courseId, studentId) => {
  const course = await courseRepository.removeStudent(courseId, studentId);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
};

const createCourse = (data) => {
  const { code, name, semester, teacherId, department, schedule, room, studentIds, totalClasses } = data;
  return courseRepository.create({
    id: `c${Date.now()}`,
    code,
    name,
    semester,
    teacherId,
    department,
    schedule,
    room,
    studentIds,
    totalClasses,
  });
};

const updateCourse = async (id, update) => {
  const existing = await courseRepository.findById(id);
  if (!existing) throw new HttpError(404, 'Course not found');
  return courseRepository.updateById(id, update);
};

const deleteCourse = async (id) => {
  const course = await courseRepository.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  await courseRepository.deleteById(id);
  return course;
};

module.exports = {
  getAllCourses,
  getCourseById,
  getCoursesForUser,
  getCourseStudents,
  addStudent,
  removeStudent,
  createCourse,
  updateCourse,
  deleteCourse,
};
