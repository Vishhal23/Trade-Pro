// ===========================================
// Trade Pro - Stock Routes
// ===========================================

const express = require('express');
const router = express.Router();
const {
  getStocks,
  getStock,
  createStock,
  updateStock,
  deleteStock,
} = require('../controllers/stockController');
const { protect, admin } = require('../middleware/auth');

// All stock routes require authentication
router.use(protect);

// User routes - view stocks
router.get('/', getStocks);
router.get('/:id', getStock);

// Admin routes - manage stocks
router.post('/', admin, createStock);
router.put('/:id', admin, updateStock);
router.delete('/:id', admin, deleteStock);

module.exports = router;
