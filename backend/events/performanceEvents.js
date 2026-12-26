// Real-time side effects for performance changes.
const { getIoInstance } = require('../services/socketService');

const emitPerformanceUpdate = (payload) => {
  getIoInstance().emit('performance_update', payload);
};

module.exports = { emitPerformanceUpdate };
