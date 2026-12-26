// Real-time side effects for messages.
const { getIoInstance } = require('../services/socketService');

const emitMessageReceived = (message) => {
  getIoInstance().emit('receive_message', message);
};

module.exports = { emitMessageReceived };
