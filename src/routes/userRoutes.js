const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// All routes below require a valid JWT
router.use(protect);

router.get('/', authorize('admin'), getAllUsers);       // GET    /api/users
router.get('/:id', getUserById);                       // GET    /api/users/:id
router.put('/:id', updateUser);                        // PUT    /api/users/:id
router.delete('/:id', authorize('admin'), deleteUser); // DELETE /api/users/:id

module.exports = router;
