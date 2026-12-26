// Central error handler. Preserves the existing response contract:
// known failures carry an HTTP status (HttpError); anything else is a 500
// whose body is the error message, exactly as the old inline try/catch blocks
// returned.
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const status = err.status || 500;
  const body = { message: err.message };
  // Pass through field-level validation details when present (only set by
  // errors that opt in); absent for every other failure, so the shape is
  // unchanged for them.
  if (err.errors) body.errors = err.errors;
  res.status(status).json(body);
};
