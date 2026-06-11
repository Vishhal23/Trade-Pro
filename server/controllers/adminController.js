// ===========================================
// Trade Pro - Admin Controller
// ===========================================
// Admin-only operations: manage users, view all transactions

const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Stock = require('../models/Stock');

/**
 * @desc    Get all users (Admin only)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-holdings') // Exclude holdings for list view
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users',
    });
  }
};

/**
 * @desc    Get a single user's details (Admin only)
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      'holdings.stock',
      'name symbol price'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user',
    });
  }
};

/**
 * @desc    Get all transactions across all users (Admin only)
 * @route   GET /api/admin/transactions
 * @access  Private/Admin
 */
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('user', 'name email')
      .populate('stock', 'name symbol')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error('Get all transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching transactions',
    });
  }
};

/**
 * @desc    Get platform-wide statistics (Admin only)
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStocks = await Stock.countDocuments({ isActive: true });
    const totalTransactions = await Transaction.countDocuments();

    // Calculate total trading volume
    const volumeResult = await Transaction.aggregate([
      { $group: { _id: null, totalVolume: { $sum: '$totalAmount' } } },
    ]);
    const totalVolume = volumeResult[0]?.totalVolume || 0;

    // Recent transactions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentTransactions = await Transaction.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalStocks,
        totalTransactions,
        totalVolume: parseFloat(totalVolume.toFixed(2)),
        recentTransactions,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching stats',
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  getAllTransactions,
  getStats,
};
