const express  = require('express');
const router   = express.Router();

const userController = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const { validateUpdateUser, validateChangeRole } = require('../middleware/validate.middleware');

// All routes below require authentication
router.use(protect);

router
  .route('/')
  .get(restrictTo('admin'), userController.getAllUsers);   // Admin only

router
  .route('/:id')
  .get(userController.getUserById)                        // Auth user or admin
  .patch(validateUpdateUser, userController.updateUser)   // Auth user or admin
  .delete(restrictTo('admin'), userController.deleteUser); // Admin only

router
  .route('/:id/role')
  .patch(
    restrictTo('admin'),
    validateChangeRole,
    userController.changeRole
  );

module.exports = router;