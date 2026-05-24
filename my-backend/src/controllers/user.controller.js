const User        = require('../models/user.model');
const AppError    = require('../utils/AppError.util');
const asyncHandler = require('../utils/asyncHandler.util');
const sendResponse = require('../utils/response.util');

// Helper — strip dangerous fields from update body
const filterBody = (body, ...allowedFields) => {
  const obj = {};
  allowedFields.forEach((field) => {
    if (body[field] !== undefined) obj[field] = body[field];
  });
  return obj;
};

// ── GET /api/users ─────────────────────────────────────────────────────────
exports.getAllUsers = asyncHandler(async (req, res) => {
  // Basic pagination + filtering
  const page   = Math.max(1, parseInt(req.query.page)  || 1);
  const limit  = Math.min(100, parseInt(req.query.limit) || 10);
  const skip   = (page - 1) * limit;

  const filter = {};
  if (req.query.role)   filter.role   = req.query.role;
  if (req.query.active) filter.active = req.query.active === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  sendResponse(res, 200, 'Users fetched successfully', {
    users,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
});

// ── GET /api/users/:id ─────────────────────────────────────────────────────
exports.getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password').lean();
  if (!user) return next(new AppError('No user found with that ID.', 404));
  sendResponse(res, 200, 'User fetched successfully', { user });
});

// ── PATCH /api/users/:id ───────────────────────────────────────────────────
exports.updateUser = asyncHandler(async (req, res, next) => {
  // Allow only safe fields — never password/role here
  const filteredBody = filterBody(req.body, 'name', 'email', 'phone', 'avatar');

  if (Object.keys(filteredBody).length === 0) {
    return next(new AppError('No valid fields provided for update.', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    filteredBody,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) return next(new AppError('No user found with that ID.', 404));
  sendResponse(res, 200, 'User updated successfully', { user });
});

// ── DELETE /api/users/:id ──────────────────────────────────────────────────
exports.deleteUser = asyncHandler(async (req, res, next) => {
  // Soft-delete: set active=false instead of removing the record
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { active: false },
    { new: true }
  );
  if (!user) return next(new AppError('No user found with that ID.', 404));
  sendResponse(res, 200, 'User deactivated successfully');
});

// ── PATCH /api/users/:id/role ──────────────────────────────────────────────
exports.changeRole = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) return next(new AppError('No user found with that ID.', 404));
  sendResponse(res, 200, `User role updated to '${user.role}'`, { user });
});