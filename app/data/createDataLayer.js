// The app's data-access layer, extracted out of the React context so it carries
// no React or React Native dependencies and can be unit-tested in plain Node.
// All I/O collaborators (api, cache, error, offline-sync, validation) and the
// current connectivity flag are injected, so this module imports nothing that
// touches the device. DataContext wires the real services and React state in.
//
// Two read patterns recur across the original context and are collapsed here:
//   - resolveCached: cache-first read, fall back to the API, persist, and on
//     failure serve a force-read cache entry when offline.
//   - resolveFresh:  always hit the API, falling back to a force-read cache
//     entry only when offline.
// Mutations keep their own explicit shapes because their validation, cache
// invalidation, and offline-queue payloads differ case by case.

const { isMockUser, getMockUser, getMockCourse, getMockCoursesForUser, getMockPerformance, getMockPerformancesForStudent } = require('./mockData');
const { calculateMockGpa } = require('../domain/gpa');

const createDataLayer = ({
  apiService,
  cacheService,
  errorService,
  offlineSyncService,
  validationService,
  getIsOnline,
}) => {
  const isOnline = () => getIsOnline();

  const reportError = (name, error) => {
    if (errorService && typeof errorService.handleError === 'function') {
      errorService.handleError(name, error);
    } else {
      console.error(`${name} error:`, error);
    }
  };

  // Cache-first read with an offline force-read fallback.
  const resolveCached = async ({ errorName, getCached, fetch, cache, getCachedForce, defaultValue }) => {
    try {
      const cached = await getCached();
      if (cached) return cached;

      const result = await fetch();
      if (result) await cache(result);
      return result;
    } catch (error) {
      if (!isOnline()) {
        const cachedOffline = await getCachedForce();
        if (cachedOffline) return cachedOffline;
      }
      reportError(errorName, error);
      return defaultValue;
    }
  };

  // Always-fresh read with an offline force-read fallback.
  const resolveFresh = async ({ errorName, fetch, getCachedForce, defaultValue }) => {
    try {
      return await fetch();
    } catch (error) {
      if (!isOnline() && getCachedForce) {
        const cached = await getCachedForce();
        if (cached) return cached;
      }
      reportError(errorName, error);
      return defaultValue;
    }
  };

  // ----------------------------------------------------------------- reads

  const getUserById = async (userId) => {
    if (isMockUser(userId)) return getMockUser(userId);
    return resolveCached({
      errorName: 'getUserById',
      getCached: () => cacheService.getCachedUserData(userId),
      fetch: () => apiService.userAPI.getUserById(userId),
      cache: (user) => cacheService.cacheUserData(userId, user),
      getCachedForce: () => cacheService.getCachedUserData(userId, true),
      defaultValue: null,
    });
  };

  const getCourseById = async (courseId) => {
    const mockCourse = getMockCourse(courseId);
    if (mockCourse) return mockCourse;
    return resolveCached({
      errorName: 'getCourseById',
      getCached: () => cacheService.getCachedCourseData(courseId),
      fetch: () => apiService.courseAPI.getCourseById(courseId),
      cache: (course) => cacheService.cacheCourseData(courseId, course),
      getCachedForce: () => cacheService.getCachedCourseData(courseId, true),
      defaultValue: null,
    });
  };

  const getUserCourses = async (userId) => {
    if (isMockUser(userId)) return getMockCoursesForUser(userId);
    return resolveFresh({
      errorName: 'getUserCourses',
      fetch: () => apiService.courseAPI.getUserCourses(userId),
      getCachedForce: () => cacheService.getCachedCoursesForUser(userId, true),
      defaultValue: [],
    });
  };

  const getCourseStudents = async (courseId) =>
    resolveFresh({
      errorName: 'getCourseStudents',
      fetch: () => apiService.courseAPI.getCourseStudents(courseId),
      getCachedForce: () => cacheService.getCachedStudentsForCourse(courseId, true),
      defaultValue: [],
    });

  const getPerformance = async (studentId, courseId) => {
    const mockPerformance = getMockPerformance(studentId, courseId);
    if (mockPerformance) return mockPerformance;
    return resolveCached({
      errorName: 'getPerformance',
      getCached: () => cacheService.getCachedPerformanceData(studentId, courseId),
      fetch: () => apiService.performanceAPI.getPerformance(studentId, courseId),
      cache: (performance) => cacheService.cachePerformanceData(studentId, courseId, performance),
      getCachedForce: () => cacheService.getCachedPerformanceData(studentId, courseId, true),
      defaultValue: null,
    });
  };

  const getStudentPerformances = async (studentId) => {
    if (isMockUser(studentId)) return getMockPerformancesForStudent(studentId);
    return resolveFresh({
      errorName: 'getStudentPerformances',
      fetch: () => apiService.performanceAPI.getStudentPerformances(studentId),
      getCachedForce: () => cacheService.getCachedPerformancesForStudent(studentId, true),
      defaultValue: [],
    });
  };

  const getCourseAnnouncements = async (courseId) =>
    resolveCached({
      errorName: 'getCourseAnnouncements',
      getCached: () => cacheService.getCachedAnnouncementData(courseId),
      fetch: () => apiService.announcementAPI.getCourseAnnouncements(courseId),
      cache: (announcements) => cacheService.cacheAnnouncementData(courseId, announcements),
      getCachedForce: () => cacheService.getCachedAnnouncementData(courseId, true),
      defaultValue: [],
    });

  const getUserMessages = async (userId) =>
    resolveCached({
      errorName: 'getUserMessages',
      getCached: () => cacheService.getCachedMessageData(userId),
      fetch: () => apiService.messageAPI.getUserMessages(userId),
      cache: (messages) => cacheService.cacheMessageData(userId, messages),
      getCachedForce: () => cacheService.getCachedMessageData(userId, true),
      defaultValue: [],
    });

  const getUserNotifications = async (userId) =>
    resolveCached({
      errorName: 'getUserNotifications',
      getCached: () => cacheService.getCachedNotificationData(userId),
      fetch: () => apiService.notificationAPI.getUserNotifications(userId),
      cache: (notifications) => cacheService.cacheNotificationData(userId, notifications),
      getCachedForce: () => cacheService.getCachedNotificationData(userId, true),
      defaultValue: [],
    });

  const getAllStudents = async () =>
    resolveFresh({
      errorName: 'getAllStudents',
      fetch: () => apiService.userAPI.getAllStudents(),
      getCachedForce: () => cacheService.getCachedAllStudents(true),
      defaultValue: [],
    });

  const getAllTeachers = async () =>
    resolveFresh({
      errorName: 'getAllTeachers',
      fetch: () => apiService.userAPI.getAllTeachers(),
      getCachedForce: () => cacheService.getCachedAllTeachers(true),
      defaultValue: [],
    });

  const getAllUsers = async () =>
    resolveFresh({
      errorName: 'getAllUsers',
      fetch: () => apiService.userAPI.getAllUsers(),
      getCachedForce: () => cacheService.getCachedAllUsers(true),
      defaultValue: [],
    });

  const calculateStudentGPA = async (studentId) => {
    if (isMockUser(studentId)) {
      return calculateMockGpa(getMockPerformancesForStudent(studentId));
    }

    try {
      return await apiService.performanceAPI.calculateStudentGPA(studentId);
    } catch (error) {
      if (!isOnline()) return '0.00';
      reportError('calculateStudentGPA', error);
      return '0.00';
    }
  };

  // --------------------------------------------------------------- mutations

  const updatePerformance = async (studentId, courseId, performanceData) => {
    try {
      const validation = validationService.validatePerformance(performanceData);
      if (!validation.isValid) {
        errorService.handleError('validation_error', new Error('Performance validation failed'), { showAlert: false });
        throw new Error('Validation failed');
      }

      const result = await apiService.performanceAPI.updatePerformance(studentId, courseId, performanceData);
      await cacheService.removeItem(cacheService.generateKey('performance_data_', `${studentId}_${courseId}`));
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({
          type: 'UPDATE_PERFORMANCE',
          studentId,
          courseId,
          data: performanceData,
        });
        if (queueResult) {
          return { offline: true, message: 'Performance update queued for sync when online', studentId, courseId };
        }
      }

      if (error.message !== 'Validation failed') reportError('updatePerformance', error);
      throw error;
    }
  };

  const addAnnouncement = async (announcement) => {
    try {
      const titleError = validationService.validateRequired(announcement.title, 'Title');
      const contentError = validationService.validateRequired(announcement.content, 'Content');

      if (titleError) {
        errorService.handleError('form_error', new Error(titleError), { showAlert: false });
        throw new Error(titleError);
      }
      if (contentError) {
        errorService.handleError('form_error', new Error(contentError), { showAlert: false });
        throw new Error(contentError);
      }

      const result = await apiService.announcementAPI.createAnnouncement(announcement);
      await cacheService.removeItem(cacheService.generateKey('announcement_data_', announcement.courseId));
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'ADD_ANNOUNCEMENT', data: announcement });
        if (queueResult) {
          return { offline: true, message: 'Announcement queued for sync when online', courseId: announcement.courseId };
        }
      }

      if (!error.message.includes('required')) reportError('addAnnouncement', error);
      throw error;
    }
  };

  const sendMessage = async (message) => {
    try {
      const receiverError = validationService.validateRequired(message.receiverId, 'Recipient');
      const subjectError = validationService.validateRequired(message.subject, 'Subject');
      const contentError = validationService.validateRequired(message.message, 'Message');

      if (receiverError) {
        errorService.handleError('form_error', new Error(receiverError), { showAlert: false });
        throw new Error(receiverError);
      }
      if (subjectError) {
        errorService.handleError('form_error', new Error(subjectError), { showAlert: false });
        throw new Error(subjectError);
      }
      if (contentError) {
        errorService.handleError('form_error', new Error(contentError), { showAlert: false });
        throw new Error(contentError);
      }

      const result = await apiService.messageAPI.sendMessage(message);
      await cacheService.removeItem(cacheService.generateKey('message_data_', message.senderId));
      await cacheService.removeItem(cacheService.generateKey('message_data_', message.receiverId));
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'SEND_MESSAGE', data: message });
        if (queueResult) {
          return { offline: true, message: 'Message queued for sync when online', senderId: message.senderId, receiverId: message.receiverId };
        }
      }

      if (!error.message.includes('required')) reportError('sendMessage', error);
      throw error;
    }
  };

  const sendGroupMessage = async (message) => {
    try {
      const receiversError = validationService.validateRequired(message.receiverIds, 'Recipients');
      const subjectError = validationService.validateRequired(message.subject, 'Subject');
      const contentError = validationService.validateRequired(message.message, 'Message');

      if (receiversError || !Array.isArray(message.receiverIds) || message.receiverIds.length === 0) {
        errorService.handleError('form_error', new Error('At least one recipient is required'), { showAlert: false });
        throw new Error('Recipients are required');
      }
      if (subjectError) {
        errorService.handleError('form_error', new Error(subjectError), { showAlert: false });
        throw new Error(subjectError);
      }
      if (contentError) {
        errorService.handleError('form_error', new Error(contentError), { showAlert: false });
        throw new Error(contentError);
      }

      const result = await apiService.messageAPI.sendGroupMessage(message);
      await cacheService.removeItem(cacheService.generateKey('message_data_', message.senderId));
      for (const receiverId of message.receiverIds) {
        await cacheService.removeItem(cacheService.generateKey('message_data_', receiverId));
      }
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'SEND_GROUP_MESSAGE', data: message });
        if (queueResult) {
          return { offline: true, message: 'Group message queued for sync when online', senderId: message.senderId, receiverIds: message.receiverIds };
        }
      }

      if (!error.message.includes('required')) reportError('sendGroupMessage', error);
      throw error;
    }
  };

  const createMessageGroup = async (groupData) => {
    try {
      const nameError = validationService.validateRequired(groupData.groupName, 'Group Name');
      const membersError = validationService.validateRequired(groupData.memberIds, 'Group Members');

      if (nameError) {
        errorService.handleError('form_error', new Error(nameError), { showAlert: false });
        throw new Error(nameError);
      }
      if (membersError || !Array.isArray(groupData.memberIds) || groupData.memberIds.length === 0) {
        errorService.handleError('form_error', new Error('At least one member is required'), { showAlert: false });
        throw new Error('Members are required');
      }

      const result = await apiService.messageAPI.createMessageGroup(groupData);
      await cacheService.removeItem(cacheService.generateKey('message_data_', groupData.creatorId));
      for (const memberId of groupData.memberIds) {
        await cacheService.removeItem(cacheService.generateKey('message_data_', memberId));
      }
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'CREATE_MESSAGE_GROUP', data: groupData });
        if (queueResult) {
          return { offline: true, message: 'Message group creation queued for sync when online', creatorId: groupData.creatorId, memberIds: groupData.memberIds };
        }
      }

      if (!error.message.includes('required')) reportError('createMessageGroup', error);
      throw error;
    }
  };

  const addUser = async (user) => {
    try {
      const validation = validationService.validateUserRegistration(user);
      if (!validation.isValid) {
        errorService.handleError('validation_error', new Error('User validation failed'), { showAlert: false });
        throw new Error('Validation failed');
      }

      const result = await apiService.userAPI.register(user);
      await cacheService.clearCache();
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'CREATE_USER', data: user });
        if (queueResult) {
          return { offline: true, message: 'User creation queued for sync when online' };
        }
      }

      if (error.message !== 'Validation failed') reportError('addUser', error);
      throw error;
    }
  };

  const updateUser = async (userId, updates) => {
    try {
      const result = await apiService.userAPI.updateUser(userId, updates);
      await cacheService.removeItem(cacheService.generateKey('user_data_', userId));
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'UPDATE_USER', userId, data: updates });
        if (queueResult) {
          return { offline: true, message: 'User update queued for sync when online', userId };
        }
      }

      reportError('updateUser', error);
      throw error;
    }
  };

  const deleteUser = async (userId) => {
    try {
      const result = await apiService.userAPI.deleteUser(userId);
      await cacheService.removeItem(cacheService.generateKey('user_data_', userId));
      await cacheService.clearCache();
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'DELETE_USER', userId });
        if (queueResult) {
          return { offline: true, message: 'User deletion queued for sync when online', userId };
        }
      }

      reportError('deleteUser', error);
      throw error;
    }
  };

  const createCourse = async (courseData) => {
    try {
      if (!courseData.code || !courseData.name || !courseData.teacherId) {
        throw new Error('Course code, name, and teacher ID are required');
      }

      return await apiService.courseAPI.createCourse(courseData);
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'CREATE_COURSE', data: courseData });
        if (queueResult) {
          return { offline: true, message: 'Course creation queued for sync when online' };
        }
      }

      reportError('createCourse', error);
      throw error;
    }
  };

  const updateCourse = async (courseId, courseData) => {
    try {
      return await apiService.courseAPI.updateCourse(courseId, courseData);
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'UPDATE_COURSE', courseId, data: courseData });
        if (queueResult) {
          return { offline: true, message: 'Course update queued for sync when online', courseId };
        }
      }

      reportError('updateCourse', error);
      throw error;
    }
  };

  const deleteCourse = async (courseId) => {
    try {
      return await apiService.courseAPI.deleteCourse(courseId);
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'DELETE_COURSE', courseId });
        if (queueResult) {
          return { offline: true, message: 'Course deletion queued for sync when online', courseId };
        }
      }

      reportError('deleteCourse', error);
      throw error;
    }
  };

  const createNotification = async (notificationData) => {
    try {
      const result = await apiService.notificationAPI.createNotification(notificationData);
      await cacheService.removeItem(cacheService.generateKey('notification_data_', notificationData.userId));
      return result;
    } catch (error) {
      if (!isOnline() && error.isNetworkError) {
        const queueResult = await offlineSyncService.queueOperation({ type: 'CREATE_NOTIFICATION', data: notificationData });
        if (queueResult) {
          return { offline: true, message: 'Notification creation queued for sync when online', userId: notificationData.userId };
        }
      }

      reportError('createNotification', error);
      throw error;
    }
  };

  return {
    getUserById,
    getCourseById,
    getUserCourses,
    getCourseStudents,
    getPerformance,
    getStudentPerformances,
    updatePerformance,
    getCourseAnnouncements,
    addAnnouncement,
    getUserMessages,
    sendMessage,
    sendGroupMessage,
    createMessageGroup,
    calculateStudentGPA,
    getAllStudents,
    getAllTeachers,
    getAllUsers,
    addUser,
    updateUser,
    deleteUser,
    createCourse,
    updateCourse,
    deleteCourse,
    getUserNotifications,
    createNotification,
    isMockUser,
    getMockUser,
  };
};

module.exports = { createDataLayer };
