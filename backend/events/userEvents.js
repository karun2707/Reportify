// Real-time side effects for user changes.
const { getIoInstance } = require('../services/socketService');

const emitUserUpdate = (user) => {
  getIoInstance().emit('user_update', user);
};

module.exports = { emitUserUpdate };
