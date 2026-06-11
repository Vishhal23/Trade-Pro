// ===========================================
// Trade Pro - Transaction Model
// ===========================================
// Records all buy/sell transactions for audit and history

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    // Reference to the user who made the trade
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Reference to the stock being traded
    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stock',
      required: true,
    },

    // Type of transaction
    type: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: [true, 'Please specify transaction type (BUY/SELL)'],
    },

    // Number of shares traded
    quantity: {
      type: Number,
      required: [true, 'Please specify quantity'],
      min: [1, 'Quantity must be at least 1'],
    },

    // Price per share at time of transaction
    pricePerShare: {
      type: Number,
      required: [true, 'Price per share is required'],
    },

    // Total value of the transaction (quantity * pricePerShare)
    totalAmount: {
      type: Number,
      required: true,
    },

    // User's balance after this transaction
    balanceAfter: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true, // Automatically tracks when trades were made
  }
);

module.exports = mongoose.model('Transaction', transactionSchema);
