// Data access for users. Only the lookups other domains need are exposed here.
const User = require('../models/User');

module.exports = {
  findAll: () => User.find({}),
  findByBusinessId: (id) => User.findOne({ id }),
  // Same lookup without credentials/2FA secrets; used to attach req.user.
  findPublicByBusinessId: (id) =>
    User.findOne({ id }).select('-password -twoFactorSecret -twoFactorBackupCodes'),
  findByBusinessIds: (ids) => User.find({ id: { $in: ids } }),
  findByRole: (role) => User.find({ role }),
  updateById: (id, update) =>
    User.findOneAndUpdate({ id }, { $set: update }, { new: true }),
  deleteById: (id) => User.findOneAndDelete({ id }),
};
