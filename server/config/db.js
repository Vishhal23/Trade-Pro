// ===========================================
// Trade Pro - Database Configuration
// ===========================================
// Connects to MongoDB. Falls back to MongoMemoryServer
// if no external MongoDB is available.

const mongoose = require('mongoose');

let mongoServer = null; // Reference to in-memory server (if used)

/**
 * Connect to MongoDB database
 * First tries the MONGO_URI from .env.
 * If that fails, spins up an in-memory MongoDB instance.
 */
const connectDB = async () => {
  try {
    // Try connecting to the configured MongoDB URI
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 3000, // Fail fast if unavailable
    });
    console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.log('⚠️  External MongoDB not available. Starting in-memory server...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log(`✅ MongoDB In-Memory Server running at ${uri}`);

      // Auto-seed when using memory server (data is ephemeral)
      await seedData();
    } catch (memErr) {
      console.error('❌ Failed to start in-memory MongoDB:', memErr.message);
      process.exit(1);
    }
  }
};

/**
 * Seed initial data into the in-memory database
 */
async function seedData() {
  const User = require('../models/User');
  const Stock = require('../models/Stock');
  const Transaction = require('../models/Transaction');

  // Only seed if database is empty
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  console.log('📦 Seeding in-memory database...');

  const sampleStocks = [
    { name: 'Apple Inc.', symbol: 'AAPL', price: 178.72, description: 'Technology giant known for iPhone, Mac, and services.', sector: 'Technology', marketCap: 'Mega Cap' },
    { name: 'Microsoft Corporation', symbol: 'MSFT', price: 378.91, description: 'World leader in software, cloud computing, and AI.', sector: 'Technology', marketCap: 'Mega Cap' },
    { name: 'Alphabet Inc.', symbol: 'GOOGL', price: 141.80, description: 'Parent company of Google, leader in search and advertising.', sector: 'Technology', marketCap: 'Mega Cap' },
    { name: 'Amazon.com Inc.', symbol: 'AMZN', price: 186.49, description: 'E-commerce and cloud computing giant.', sector: 'Consumer', marketCap: 'Mega Cap' },
    { name: 'Tesla Inc.', symbol: 'TSLA', price: 248.42, description: 'Electric vehicle and clean energy company.', sector: 'Consumer', marketCap: 'Large Cap' },
    { name: 'NVIDIA Corporation', symbol: 'NVDA', price: 495.22, description: 'Leading designer of graphics processing units (GPUs).', sector: 'Technology', marketCap: 'Mega Cap' },
    { name: 'JPMorgan Chase & Co.', symbol: 'JPM', price: 172.56, description: 'Largest bank in the US by assets.', sector: 'Finance', marketCap: 'Large Cap' },
    { name: 'Johnson & Johnson', symbol: 'JNJ', price: 156.74, description: 'Global healthcare and pharmaceutical company.', sector: 'Healthcare', marketCap: 'Large Cap' },
    { name: 'Exxon Mobil Corporation', symbol: 'XOM', price: 104.57, description: 'One of the world\'s largest oil and gas companies.', sector: 'Energy', marketCap: 'Large Cap' },
    { name: 'Meta Platforms Inc.', symbol: 'META', price: 326.49, description: 'Social media conglomerate (Facebook, Instagram, WhatsApp).', sector: 'Technology', marketCap: 'Mega Cap' },
    { name: 'Procter & Gamble Co.', symbol: 'PG', price: 152.33, description: 'Consumer goods corporation with brands like Tide and Gillette.', sector: 'Consumer', marketCap: 'Large Cap' },
    { name: 'UnitedHealth Group', symbol: 'UNH', price: 524.15, description: 'Largest healthcare company in the US by revenue.', sector: 'Healthcare', marketCap: 'Mega Cap' },
    { name: 'Caterpillar Inc.', symbol: 'CAT', price: 278.94, description: 'World\'s largest construction equipment manufacturer.', sector: 'Industrial', marketCap: 'Large Cap' },
    { name: 'NextEra Energy Inc.', symbol: 'NEE', price: 65.82, description: 'World\'s largest generator of renewable energy.', sector: 'Utilities', marketCap: 'Large Cap' },
    { name: 'Prologis Inc.', symbol: 'PLD', price: 118.45, description: 'Global leader in logistics real estate.', sector: 'Real Estate', marketCap: 'Large Cap' },
  ];

  // Generate price history helper
  const genHistory = (basePrice) => {
    const history = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        price: parseFloat((basePrice * (0.9 + Math.random() * 0.2)).toFixed(2)),
        date,
      });
    }
    history[history.length - 1].price = basePrice;
    return history;
  };

  // Create stocks
  const stocks = [];
  for (const s of sampleStocks) {
    const ph = genHistory(s.price);
    const stock = await Stock.create({
      ...s,
      previousPrice: ph[ph.length - 2].price,
      priceHistory: ph,
    });
    stocks.push(stock);
  }

  // Create admin user
  await User.create({
    name: 'Admin User',
    email: 'admin@tradepro.com',
    password: 'admin123',
    role: 'admin',
    balance: 100000,
  });

  // Create demo user with holdings
  const demoUser = await User.create({
    name: 'Demo Trader',
    email: 'demo@tradepro.com',
    password: 'demo123',
    role: 'user',
    balance: 10000,
  });

  const aapl = stocks.find((s) => s.symbol === 'AAPL');
  const msft = stocks.find((s) => s.symbol === 'MSFT');
  const tsla = stocks.find((s) => s.symbol === 'TSLA');

  if (aapl && msft && tsla) {
    demoUser.holdings = [
      { stock: aapl._id, quantity: 10, avgBuyPrice: 170.50 },
      { stock: msft._id, quantity: 5, avgBuyPrice: 365.00 },
      { stock: tsla._id, quantity: 8, avgBuyPrice: 240.00 },
    ];
    const totalSpent = 170.50 * 10 + 365.00 * 5 + 240.00 * 8;
    demoUser.balance = 10000 - totalSpent + 5000;
    await demoUser.save();

    await Transaction.create([
      { user: demoUser._id, stock: aapl._id, type: 'BUY', quantity: 10, pricePerShare: 170.50, totalAmount: 1705.00, balanceAfter: 8295.00 },
      { user: demoUser._id, stock: msft._id, type: 'BUY', quantity: 5, pricePerShare: 365.00, totalAmount: 1825.00, balanceAfter: 6470.00 },
      { user: demoUser._id, stock: tsla._id, type: 'BUY', quantity: 8, pricePerShare: 240.00, totalAmount: 1920.00, balanceAfter: 4550.00 },
    ]);
  }

  console.log('✅ In-memory database seeded (admin@tradepro.com / admin123, demo@tradepro.com / demo123)');
}

module.exports = connectDB;
