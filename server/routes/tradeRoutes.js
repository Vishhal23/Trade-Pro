// ===========================================
// Trade Pro - Trade Routes
// ===========================================

const express = require('express');
const router = express.Router();
const {
  buyStock,
  sellStock,
  getPortfolio,
  getTransactions,
} = require('../controllers/tradeController');
const { protect } = require('../middleware/auth');

// All trade routes require authentication
router.use(protect);

router.post('/buy', buyStock);
router.post('/sell', sellStock);
router.get('/portfolio', getPortfolio);
router.get('/transactions', getTransactions);

module.exports = router;
