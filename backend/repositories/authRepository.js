// Data access for the auth flows. Owns the User lookups/persistence that the
// auth service needs; the service never touches the model directly.
const User = require('../models/User');

module.exports = {
  findByEmail: (email) => User.findOne({ email }),
  create: (data) => User.create(data),
  save: (user) => user.save(),
};
