// Characterization tests for the extracted data layer (app/data/createDataLayer).
// These lock the behavior the React DataContext used to implement inline, so the
// extraction and the subsequent de-duplication can be proven behavior-preserving.
// Runs in plain Node: the data layer takes all collaborators by injection and
// imports nothing from React Native, so no jest-expo transform is needed.

const { createDataLayer } = require('../app/data/createDataLayer');

const makeDeps = () => {
  const state = { online: true };

  const apiService = {
    userAPI: {
      getUserById: jest.fn(),
      getAllStudents: jest.fn(),
      getAllTeachers: jest.fn(),
      getAllUsers: jest.fn(),
      register: jest.fn(),
      updateUser: jest.fn(),
      deleteUser: jest.fn(),
    },
    courseAPI: {
      getCourseById: jest.fn(),
      getUserCourses: jest.fn(),
      getCourseStudents: jest.fn(),
      createCourse: jest.fn(),
      updateCourse: jest.fn(),
      deleteCourse: jest.fn(),
    },
    performanceAPI: {
      getPerformance: jest.fn(),
      getStudentPerformances: jest.fn(),
      updatePerformance: jest.fn(),
      calculateStudentGPA: jest.fn(),
    },
    announcementAPI: {
      getCourseAnnouncements: jest.fn(),
      createAnnouncement: jest.fn(),
    },
    messageAPI: {
      getUserMessages: jest.fn(),
      sendMessage: jest.fn(),
      sendGroupMessage: jest.fn(),
      createMessageGroup: jest.fn(),
    },
    notificationAPI: {
      getUserNotifications: jest.fn(),
      createNotification: jest.fn(),
    },
  };

  const cacheService = {
    getCachedUserData: jest.fn(),
    cacheUserData: jest.fn(),
    getCachedCourseData: jest.fn(),
    cacheCourseData: jest.fn(),
    getCachedCoursesForUser: jest.fn(),
    getCachedStudentsForCourse: jest.fn(),
    getCachedPerformanceData: jest.fn(),
    cachePerformanceData: jest.fn(),
    getCachedPerformancesForStudent: jest.fn(),
    getCachedAnnouncementData: jest.fn(),
    cacheAnnouncementData: jest.fn(),
    getCachedMessageData: jest.fn(),
    cacheMessageData: jest.fn(),
    getCachedNotificationData: jest.fn(),
    cacheNotificationData: jest.fn(),
    getCachedAllStudents: jest.fn(),
    getCachedAllTeachers: jest.fn(),
    getCachedAllUsers: jest.fn(),
    removeItem: jest.fn(),
    clearCache: jest.fn(),
    generateKey: jest.fn((prefix, id) => `${prefix}${id}`),
  };

  const errorService = { handleError: jest.fn() };
  const offlineSyncService = { queueOperation: jest.fn() };
  const validationService = {
    validatePerformance: jest.fn(() => ({ isValid: true })),
    validateRequired: jest.fn(() => null),
    validateUserRegistration: jest.fn(() => ({ isValid: true })),
  };

  const layer = createDataLayer({
    apiService,
    cacheService,
    errorService,
    offlineSyncService,
    validationService,
    getIsOnline: () => state.online,
  });

  return { layer, apiService, cacheService, errorService, offlineSyncService, validationService, state };
};

const networkError = () => Object.assign(new Error('Network request failed'), { isNetworkError: true });

// ---------------------------------------------------------------- mock paths
describe('mock data short-circuits', () => {
  it('getUserById returns the mock user without touching cache or api', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    const user = await layer.getUserById('s001');
    expect(user.name).toBe('John Student');
    expect(cacheService.getCachedUserData).not.toHaveBeenCalled();
    expect(apiService.userAPI.getUserById).not.toHaveBeenCalled();
  });

  it('getCourseById returns the mock course for a seeded id', async () => {
    const { layer, apiService } = makeDeps();
    const course = await layer.getCourseById('c002');
    expect(course.code).toBe('CS102');
    expect(apiService.courseAPI.getCourseById).not.toHaveBeenCalled();
  });

  it('getUserCourses returns only the mock courses a mock user is enrolled in', async () => {
    const { layer, apiService } = makeDeps();
    const courses = await layer.getUserCourses('s001');
    expect(courses.map((c) => c.id)).toEqual(['c001', 'c002', 'c003']);
    expect(apiService.courseAPI.getUserCourses).not.toHaveBeenCalled();
  });

  it('getPerformance returns mock performance for a seeded pair', async () => {
    const { layer } = makeDeps();
    const perf = await layer.getPerformance('s001', 'c001');
    expect(perf.id).toBe('perf_s001_c001');
  });

  it('getStudentPerformances returns all mock performances for the student', async () => {
    const { layer } = makeDeps();
    const perfs = await layer.getStudentPerformances('s001');
    expect(perfs).toHaveLength(3);
  });

  it('calculateStudentGPA computes the 4.0-scale string from mock grades', async () => {
    const { layer, apiService } = makeDeps();
    const gpa = await layer.calculateStudentGPA('s001');
    expect(gpa).toBe('3.53');
    expect(apiService.performanceAPI.calculateStudentGPA).not.toHaveBeenCalled();
  });

  it('calculateStudentGPA returns 0.00 for a mock user with no performances', async () => {
    const { layer } = makeDeps();
    expect(await layer.calculateStudentGPA('a001')).toBe('0.00');
  });
});

// ------------------------------------------------------------ cache-first read
describe('getUserById (non-mock, cache-first)', () => {
  it('returns a cache hit without calling the api', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    cacheService.getCachedUserData.mockResolvedValueOnce({ id: 'u9', name: 'Cached' });
    const user = await layer.getUserById('u9');
    expect(user.name).toBe('Cached');
    expect(apiService.userAPI.getUserById).not.toHaveBeenCalled();
  });

  it('falls through to the api and caches the result on a miss', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    cacheService.getCachedUserData.mockResolvedValueOnce(null);
    apiService.userAPI.getUserById.mockResolvedValueOnce({ id: 'u9', name: 'Fetched' });
    const user = await layer.getUserById('u9');
    expect(user.name).toBe('Fetched');
    expect(cacheService.cacheUserData).toHaveBeenCalledWith('u9', { id: 'u9', name: 'Fetched' });
  });

  it('reports the error and returns null when the api fails while online', async () => {
    const { layer, apiService, cacheService, errorService } = makeDeps();
    cacheService.getCachedUserData.mockResolvedValueOnce(null);
    const err = new Error('boom');
    apiService.userAPI.getUserById.mockRejectedValueOnce(err);
    const user = await layer.getUserById('u9');
    expect(user).toBeNull();
    expect(errorService.handleError).toHaveBeenCalledWith('getUserById', err);
  });

  it('serves a force-read cache entry when the api fails while offline', async () => {
    const { layer, apiService, cacheService, errorService, state } = makeDeps();
    state.online = false;
    cacheService.getCachedUserData.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'u9', name: 'Stale' });
    apiService.userAPI.getUserById.mockRejectedValueOnce(new Error('offline'));
    const user = await layer.getUserById('u9');
    expect(user.name).toBe('Stale');
    expect(cacheService.getCachedUserData).toHaveBeenLastCalledWith('u9', true);
    expect(errorService.handleError).not.toHaveBeenCalled();
  });
});

// ------------------------------------------------------------- fresh-read path
describe('always-fresh reads', () => {
  it('getCourseStudents returns the api result directly', async () => {
    const { layer, apiService } = makeDeps();
    apiService.courseAPI.getCourseStudents.mockResolvedValueOnce([{ id: 's1' }]);
    expect(await layer.getCourseStudents('c1')).toEqual([{ id: 's1' }]);
  });

  it('getAllStudents falls back to a force-read cache when offline', async () => {
    const { layer, apiService, cacheService, state } = makeDeps();
    state.online = false;
    apiService.userAPI.getAllStudents.mockRejectedValueOnce(new Error('offline'));
    cacheService.getCachedAllStudents.mockResolvedValueOnce([{ id: 's2' }]);
    expect(await layer.getAllStudents()).toEqual([{ id: 's2' }]);
    expect(cacheService.getCachedAllStudents).toHaveBeenCalledWith(true);
  });

  it('getAllUsers returns [] and reports when the api fails while online', async () => {
    const { layer, apiService, errorService } = makeDeps();
    const err = new Error('boom');
    apiService.userAPI.getAllUsers.mockRejectedValueOnce(err);
    expect(await layer.getAllUsers()).toEqual([]);
    expect(errorService.handleError).toHaveBeenCalledWith('getAllUsers', err);
  });
});

// ----------------------------------------------------------------- mutations
describe('updatePerformance', () => {
  it('throws "Validation failed" and never calls the api when invalid', async () => {
    const { layer, apiService, validationService, errorService } = makeDeps();
    validationService.validatePerformance.mockReturnValueOnce({ isValid: false });
    await expect(layer.updatePerformance('s1', 'c1', {})).rejects.toThrow('Validation failed');
    expect(apiService.performanceAPI.updatePerformance).not.toHaveBeenCalled();
    expect(errorService.handleError).toHaveBeenCalledWith('validation_error', expect.any(Error), { showAlert: false });
  });

  it('invalidates the cached performance entry on success', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    apiService.performanceAPI.updatePerformance.mockResolvedValueOnce({ ok: true });
    const result = await layer.updatePerformance('s1', 'c1', { cat1: 90 });
    expect(result).toEqual({ ok: true });
    expect(cacheService.removeItem).toHaveBeenCalledWith('performance_data_s1_c1');
  });

  it('queues an offline operation when a network error occurs offline', async () => {
    const { layer, apiService, offlineSyncService, state } = makeDeps();
    state.online = false;
    apiService.performanceAPI.updatePerformance.mockRejectedValueOnce(networkError());
    offlineSyncService.queueOperation.mockResolvedValueOnce(true);
    const result = await layer.updatePerformance('s1', 'c1', { cat1: 90 });
    expect(result).toMatchObject({ offline: true, studentId: 's1', courseId: 'c1' });
  });
});

describe('sendMessage', () => {
  it('throws the field error when a required field is missing', async () => {
    const { layer, validationService } = makeDeps();
    validationService.validateRequired.mockReturnValueOnce('Recipient is required');
    await expect(layer.sendMessage({})).rejects.toThrow('Recipient is required');
  });

  it('invalidates both sender and receiver caches on success', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    apiService.messageAPI.sendMessage.mockResolvedValueOnce({ id: 'm1' });
    await layer.sendMessage({ senderId: 'a', receiverId: 'b', subject: 's', message: 'm' });
    expect(cacheService.removeItem).toHaveBeenCalledWith('message_data_a');
    expect(cacheService.removeItem).toHaveBeenCalledWith('message_data_b');
  });
});

describe('createNotification', () => {
  it('invalidates the user notification cache on success', async () => {
    const { layer, apiService, cacheService } = makeDeps();
    apiService.notificationAPI.createNotification.mockResolvedValueOnce({ id: 'n1' });
    await layer.createNotification({ userId: 'u1' });
    expect(cacheService.removeItem).toHaveBeenCalledWith('notification_data_u1');
  });

  it('queues offline and returns an offline acknowledgement on network failure', async () => {
    const { layer, apiService, offlineSyncService, state } = makeDeps();
    state.online = false;
    apiService.notificationAPI.createNotification.mockRejectedValueOnce(networkError());
    offlineSyncService.queueOperation.mockResolvedValueOnce(true);
    const result = await layer.createNotification({ userId: 'u1' });
    expect(result).toMatchObject({ offline: true, userId: 'u1' });
  });
});

describe('non-mock GPA path', () => {
  it('delegates to the api for a real student', async () => {
    const { layer, apiService } = makeDeps();
    apiService.performanceAPI.calculateStudentGPA.mockResolvedValueOnce('3.10');
    expect(await layer.calculateStudentGPA('u123')).toBe('3.10');
  });

  it('returns 0.00 when offline', async () => {
    const { layer, apiService, state } = makeDeps();
    state.online = false;
    apiService.performanceAPI.calculateStudentGPA.mockRejectedValueOnce(new Error('offline'));
    expect(await layer.calculateStudentGPA('u123')).toBe('0.00');
  });
});
