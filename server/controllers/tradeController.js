// ===========================================
// Trade Pro - Trade Controller
// ===========================================
// Handles buy/sell operations and portfolio management

const User = require('../models/User');
const Stock = require('../models/Stock');
const Transaction = require('../models/Transaction');

/**
 * @desc    Buy stocks
 * @route   POST /api/trade/buy
 * @access  Private
 *
 * Flow:
 * 1. Validate stock exists and is active
 * 2. Check if user has sufficient balance
 * 3. Deduct balance
 * 4. Update or create holding
 * 5. Record transaction
 */
const buyStock = async (req, res) => {
  try {
    const { stockId, quantity } = req.body;

    // Validate input
    if (!stockId || !quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid stock ID and quantity (min 1)',
      });
    }

    // Find the stock
    const stock = await Stock.findById(stockId);
    if (!stock || !stock.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found or is inactive',
      });
    }

    // Calculate total cost
    const totalCost = stock.price * quantity;

    // Get user with current balance
    const user = await User.findById(req.user._id);

    // Check if user has enough balance
    if (user.balance < totalCost) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. You need $${totalCost.toFixed(2)} but have $${user.balance.toFixed(2)}`,
      });
    }

    // Deduct balance
    user.balance -= totalCost;

    // Check if user already holds this stock
    const existingHoldingIndex = user.holdings.findIndex(
      (h) => h.stock.toString() === stockId
    );

    if (existingHoldingIndex > -1) {
      // Update existing holding - recalculate average buy price
      const existing = user.holdings[existingHoldingIndex];
      const totalShares = existing.quantity + quantity;
      const totalInvestment =
        existing.avgBuyPrice * existing.quantity + stock.price * quantity;
      existing.avgBuyPrice = totalInvestment / totalShares;
      existing.quantity = totalShares;
    } else {
      // Add new holding
      user.holdings.push({
        stock: stockId,
        quantity,
        avgBuyPrice: stock.price,
      });
    }

    await user.save();

    // Record the transaction
    const transaction = await Transaction.create({
      user: user._id,
      stock: stockId,
      type: 'BUY',
      quantity,
      pricePerShare: stock.price,
      totalAmount: totalCost,
      balanceAfter: user.balance,
    });

    res.status(201).json({
      success: true,
      message: `Successfully bought ${quantity} shares of ${stock.symbol} for $${totalCost.toFixed(2)}`,
      data: {
        transaction,
        newBalance: user.balance,
      },
    });
  } catch (error) {
    console.error('Buy stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing buy order',
    });
  }
};

/**
 * @desc    Sell stocks
 * @route   POST /api/trade/sell
 * @access  Private
 *
 * Flow:
 * 1. Validate stock exists
 * 2. Check if user holds enough shares
 * 3. Increase balance
 * 4. Update or remove holding
 * 5. Record transaction
 */
const sellStock = async (req, res) => {
  try {
    const { stockId, quantity } = req.body;

    // Validate input
    if (!stockId || !quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid stock ID and quantity (min 1)',
      });
    }

    // Find the stock
    const stock = await Stock.findById(stockId);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found',
      });
    }

    // Get user
    const user = await User.findById(req.user._id);

    // Check if user holds this stock
    const holdingIndex = user.holdings.findIndex(
      (h) => h.stock.toString() === stockId
    );

    if (holdingIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `You don't own any shares of ${stock.symbol}`,
      });
    }

    const holding = user.holdings[holdingIndex];

    // Check if user has enough shares to sell
    if (holding.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient shares. You own ${holding.quantity} shares of ${stock.symbol}`,
      });
    }

    // Calculate sale value
    const totalValue = stock.price * quantity;

    // Increase user balance
    user.balance += totalValue;

    // Update holdings
    if (holding.quantity === quantity) {
      // Remove holding entirely if selling all shares
      user.holdings.splice(holdingIndex, 1);
    } else {
      // Reduce quantity (avg buy price stays the same)
      holding.quantity -= quantity;
    }

    await user.save();

    // Record the transaction
    const transaction = await Transaction.create({
      user: user._id,
      stock: stockId,
      type: 'SELL',
      quantity,
      pricePerShare: stock.price,
      totalAmount: totalValue,
      balanceAfter: user.balance,
    });

    res.status(201).json({
      success: true,
      message: `Successfully sold ${quantity} shares of ${stock.symbol} for $${totalValue.toFixed(2)}`,
      data: {
        transaction,
        newBalance: user.balance,
      },
    });
  } catch (error) {
    console.error('Sell stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error processing sell order',
    });
  }
};

/**
 * @desc    Get user's portfolio (holdings with current values)
 * @route   GET /api/trade/portfolio
 * @access  Private
 */
const getPortfolio = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'holdings.stock',
      'name symbol price previousPrice sector'
    );

    // Calculate portfolio metrics
    let totalInvestment = 0;
    let currentValue = 0;

    const holdings = user.holdings.map((h) => {
      const invested = h.avgBuyPrice * h.quantity;
      const current = h.stock.price * h.quantity;
      const profitLoss = current - invested;
      const profitLossPercent =
        invested > 0 ? ((profitLoss / invested) * 100).toFixed(2) : 0;

      totalInvestment += invested;
      currentValue += current;

      return {
        stock: h.stock,
        quantity: h.quantity,
        avgBuyPrice: h.avgBuyPrice,
        invested: parseFloat(invested.toFixed(2)),
        currentValue: parseFloat(current.toFixed(2)),
        profitLoss: parseFloat(profitLoss.toFixed(2)),
        profitLossPercent: parseFloat(profitLossPercent),
      };
    });

    const totalProfitLoss = currentValue - totalInvestment;
    const totalProfitLossPercent =
      totalInvestment > 0
        ? ((totalProfitLoss / totalInvestment) * 100).toFixed(2)
        : 0;

    res.json({
      success: true,
      data: {
        balance: user.balance,
        holdings,
        summary: {
          totalInvestment: parseFloat(totalInvestment.toFixed(2)),
          currentValue: parseFloat(currentValue.toFixed(2)),
          totalProfitLoss: parseFloat(totalProfitLoss.toFixed(2)),
          totalProfitLossPercent: parseFloat(totalProfitLossPercent),
          totalPortfolioValue: parseFloat(
            (user.balance + currentValue).toFixed(2)
          ),
        },
      },
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching portfolio',
    });
  }
};

/**
 * @desc    Get user's transaction history
 * @route   GET /api/trade/transactions
 * @access  Private
 */
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('stock', 'name symbol')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching transactions',
    });
  }
};

module.exports = {
  buyStock,
  sellStock,
  getPortfolio,
  getTransactions,
};
