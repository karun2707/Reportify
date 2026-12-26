// Utility functions to convert between frontend and backend data structures

// Convert user from backend to frontend format
const convertUserToFrontend = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    rollNo: user.rollNo,
    year: user.year,
    photo: user.photo,
    courseIds: user.courseIds || []
  };
};

// Convert course from backend to frontend format
const convertCourseToFrontend = (course) => {
  return {
    id: course.id,
    code: course.code,
    name: course.name,
    semester: course.semester,
    teacherId: course.teacherId,
    department: course.department,
    schedule: course.schedule,
    room: course.room,
    studentIds: course.studentIds || [],
    totalClasses: course.totalClasses
  };
};

// Convert performance from backend to frontend format
const convertPerformanceToFrontend = (performance) => {
  return {
    studentId: performance.studentId,
    courseId: performance.courseId,
    cat1: performance.cat1,
    cat2: performance.cat2,
    cat3: performance.cat3,
    assignment1: performance.assignment1,
    assignment2: performance.assignment2,
    quiz1: performance.quiz1,
    quiz2: performance.quiz2,
    attendedClasses: performance.attendedClasses,
    attendance: performance.attendance,
    comments: performance.comments || {}
  };
};

// Convert announcement from backend to frontend format
const convertAnnouncementToFrontend = (announcement) => {
  return {
    id: announcement.id,
    courseId: announcement.courseId,
    teacherId: announcement.teacherId,
    title: announcement.title,
    content: announcement.content,
    date: announcement.date,
    read: announcement.read || false
  };
};

// Convert message from backend to frontend format
const convertMessageToFrontend = (message) => {
  return {
    id: message.id,
    senderId: message.senderId,
    receiverId: message.receiverId,
    subject: message.subject,
    message: message.message,
    time: message.time,
    read: message.read || false,
    courseId: message.courseId
  };
};

// Convert user from frontend to backend format
const convertUserToBackend = (user) => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    rollNo: user.rollNo,
    year: user.year,
    photo: user.photo,
    courseIds: user.courseIds || []
  };
};

// Convert course from frontend to backend format
const convertCourseToBackend = (course) => {
  return {
    id: course.id,
    code: course.code,
    name: course.name,
    semester: course.semester,
    teacherId: course.teacherId,
    department: course.department,
    schedule: course.schedule,
    room: course.room,
    studentIds: course.studentIds || [],
    totalClasses: course.totalClasses
  };
};

// Convert performance from frontend to backend format
const convertPerformanceToBackend = (performance) => {
  return {
    studentId: performance.studentId,
    courseId: performance.courseId,
    cat1: performance.cat1,
    cat2: performance.cat2,
    cat3: performance.cat3,
    assignment1: performance.assignment1,
    assignment2: performance.assignment2,
    quiz1: performance.quiz1,
    quiz2: performance.quiz2,
    attendedClasses: performance.attendedClasses,
    attendance: performance.attendance,
    comments: performance.comments || {}
  };
};

module.exports = {
  convertUserToFrontend,
  convertCourseToFrontend,
  convertPerformanceToFrontend,
  convertAnnouncementToFrontend,
  convertMessageToFrontend,
  convertUserToBackend,
  convertCourseToBackend,
  convertPerformanceToBackend
};