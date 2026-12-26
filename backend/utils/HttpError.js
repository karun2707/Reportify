// Error that carries an HTTP status code. Thrown by the service/domain layer
// so the central error handler can map it to the correct response without
// the service knowing anything about Express.
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    // Optional field-level details (e.g. password-strength failures) that the
    // error handler echoes back alongside the message.
    if (errors) this.errors = errors;
  }
}

module.exports = HttpError;
