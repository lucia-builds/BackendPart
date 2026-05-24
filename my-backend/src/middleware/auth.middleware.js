const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler.util');
const AppError   = require('../utils/AppError.util');
const User       = require('../models/user.model');

// ── Verify JWT ─────────────────────────────────────────────────────────────
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) throw new AppError('You are not logged in.', 401);

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const currentUser = await User.findById(decoded.id);

  if (!currentUser) throw new AppError('User no longer exists.', 401);

  req.user = currentUser;
  next();
});

// ── Role-Based Access Control ──────────────────────────────────────────────
exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission for this action.', 403));
  }
  next();
};