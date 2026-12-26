// Socket.IO Service Module to handle circular dependency
let ioInstance = null;

// Set the IO instance when server initializes
const setIoInstance = (io) => {
  ioInstance = io;
};

// Get the IO instance
const getIoInstance = () => {
  return ioInstance;
};

module.exports = {
  setIoInstance,
  getIoInstance
};