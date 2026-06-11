// ===========================================
// Trade Pro - Stock Model
// ===========================================
// Defines the Stock schema for tradable stocks

const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema(
  {
    // Company name (e.g., "Apple Inc.")
    name: {
      type: String,
      required: [true, 'Please provide a stock name'],
      trim: true,
      maxlength: [100, 'Stock name cannot exceed 100 characters'],
    },

    // Stock ticker symbol (e.g., "AAPL")
    symbol: {
      type: String,
      required: [true, 'Please provide a stock symbol'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [10, 'Symbol cannot exceed 10 characters'],
    },

    // Current stock price
    price: {
      type: Number,
      required: [true, 'Please provide a stock price'],
      min: [0.01, 'Price must be at least $0.01'],
    },

    // Previous closing price (for calculating change)
    previousPrice: {
      type: Number,
      default: 0,
    },

    // Company description
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    // Industry sector
    sector: {
      type: String,
      default: 'Technology',
      enum: [
        'Technology',
        'Healthcare',
        'Finance',
        'Energy',
        'Consumer',
        'Industrial',
        'Utilities',
        'Real Estate',
      ],
    },

    // Market capitalization category
    marketCap: {
      type: String,
      default: 'Large Cap',
      enum: ['Small Cap', 'Mid Cap', 'Large Cap', 'Mega Cap'],
    },

    // Historical price data for charting (last 30 days)
    priceHistory: [
      {
        price: Number,
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Whether the stock is available for trading
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Virtual field: Calculate price change percentage
 */
stockSchema.virtual('changePercent').get(function () {
  if (this.previousPrice === 0) return 0;
  return (((this.price - this.previousPrice) / this.previousPrice) * 100).toFixed(2);
});

// Ensure virtuals are included in JSON output
stockSchema.set('toJSON', { virtuals: true });
stockSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Stock', stockSchema);
