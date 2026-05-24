const AppError = require('../utils/AppError.util');

exports.validateUpdateUser = (req, res, next) => {
  const { name, email, phone } = req.body;

  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return next(new AppError('Please provide a valid email.', 400));
  }
  if (phone && !/^\+?[\d\s\-]{7,15}$/.test(phone)) {
    return next(new AppError('Please provide a valid phone number.', 400));
  }
  next();
};

exports.validateChangeRole = (req, res, next) => {
  const VALID_ROLES = ['user', 'admin', 'moderator']; // adjust to your app
  const { role } = req.body;

  if (!role) return next(new AppError('Role is required.', 400));
  if (!VALID_ROLES.includes(role))
    return next(new AppError(`Role must be one of: ${VALID_ROLES.join(', ')}`, 400));

  next();
};