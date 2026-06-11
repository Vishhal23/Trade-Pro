// ===========================================
// Trade Pro - Admin Routes
// ===========================================

const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  getAllTransactions,
  getStats,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(protect, admin);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.get('/transactions', getAllTransactions);

module.exports = router;
