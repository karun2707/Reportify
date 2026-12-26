// Real-time side effects for course changes. Centralizes the socket emit that
// was previously copy-pasted across course route handlers, so handlers no
// longer reach into the socket service directly.
const { getIoInstance } = require('../services/socketService');

const emitCourseUpdate = (course) => {
  getIoInstance().emit('course_update', course);
};

module.exports = { emitCourseUpdate };
