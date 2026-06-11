// ===========================================
// Trade Pro - Stock Controller
// ===========================================
// Handles stock CRUD operations and stock data retrieval

const Stock = require('../models/Stock');

/**
 * @desc    Get all active stocks
 * @route   GET /api/stocks
 * @access  Private
 */
const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find({ isActive: true }).sort({ symbol: 1 });

    res.json({
      success: true,
      count: stocks.length,
      data: stocks,
    });
  } catch (error) {
    console.error('Get stocks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching stocks',
    });
  }
};

/**
 * @desc    Get single stock by ID
 * @route   GET /api/stocks/:id
 * @access  Private
 */
const getStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }

    res.json({
      success: true,
      data: stock,
    });
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching stock',
    });
  }
};

/**
 * @desc    Create a new stock (Admin only)
 * @route   POST /api/stocks
 * @access  Private/Admin
 */
const createStock = async (req, res) => {
  try {
    const { name, symbol, price, description, sector, marketCap } = req.body;

    // Check if stock symbol already exists
    const existingStock = await Stock.findOne({ symbol: symbol?.toUpperCase() });
    if (existingStock) {
      return res.status(400).json({
        success: false,
        message: `Stock with symbol ${symbol} already exists`,
      });
    }

    // Generate initial price history (simulated 30-day history)
    const priceHistory = [];
    const basePrice = price;
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      // Simulate price fluctuation (±10% of base price)
      const fluctuation = basePrice * (0.9 + Math.random() * 0.2);
      priceHistory.push({
        price: parseFloat(fluctuation.toFixed(2)),
        date,
      });
    }
    // Set the last price history entry to current price
    priceHistory[priceHistory.length - 1].price = price;

    const stock = await Stock.create({
      name,
      symbol,
      price,
      previousPrice: priceHistory[priceHistory.length - 2]?.price || price,
      description,
      sector,
      marketCap,
      priceHistory,
    });

    res.status(201).json({
      success: true,
      message: 'Stock created successfully',
      data: stock,
    });
  } catch (error) {
    console.error('Create stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating stock',
    });
  }
};

/**
 * @desc    Update a stock (Admin only)
 * @route   PUT /api/stocks/:id
 * @access  Private/Admin
 */
const updateStock = async (req, res) => {
  try {
    let stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }

    // If price is being updated, save the old price as previousPrice
    // and add to price history
    if (req.body.price && req.body.price !== stock.price) {
      req.body.previousPrice = stock.price;

      // Add new price to history
      stock.priceHistory.push({
        price: req.body.price,
        date: new Date(),
      });

      // Keep only last 30 entries
      if (stock.priceHistory.length > 30) {
        stock.priceHistory = stock.priceHistory.slice(-30);
      }

      req.body.priceHistory = stock.priceHistory;
    }

    stock = await Stock.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: stock,
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating stock',
    });
  }
};

/**
 * @desc    Delete a stock (Admin only) - soft delete
 * @route   DELETE /api/stocks/:id
 * @access  Private/Admin
 */
const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }

    // Soft delete - just mark as inactive
    stock.isActive = false;
    await stock.save();

    res.json({
      success: true,
      message: `Stock ${stock.symbol} has been deactivated`,
    });
  } catch (error) {
    console.error('Delete stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting stock',
    });
  }
};

module.exports = {
  getStocks,
  getStock,
  createStock,
  updateStock,
  deleteStock,
};
