// Wraps an async route handler so rejected promises are forwarded to Express'
// error pipeline instead of being swallowed. Removes the repetitive
// try/catch block that previously lived in every handler.
module.exports = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
