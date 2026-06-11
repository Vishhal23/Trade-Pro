// ===========================================
// Trade Pro - Database Seed Script
// ===========================================
// Run this to populate the database with sample stocks and an admin user
// Usage: node seed.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Stock = require('./models/Stock');
const Transaction = require('./models/Transaction');

// ---- Sample Stock Data ----
const sampleStocks = [
  {
    name: 'Apple Tech Group Inc.',
    symbol: 'AAPL',
    price: 194.25,
    description: 'Consumer technology developer of premium devices, operating systems, and ecosystems.',
    sector: 'Technology',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Microsoft Solutions Corp.',
    symbol: 'MSFT',
    price: 412.50,
    description: 'Enterprise software, advanced cloud computing infrastructure, and generative AI research.',
    sector: 'Technology',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Google Alphabet Corp.',
    symbol: 'GOOGL',
    price: 168.30,
    description: 'Search technology, internet services, digital advertising, and cloud services.',
    sector: 'Technology',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Amazon Web Retailers Inc.',
    symbol: 'AMZN',
    price: 174.65,
    description: 'Global e-commerce marketplace and AWS cloud computing platform.',
    sector: 'Consumer',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Tesla Electric Motors Inc.',
    symbol: 'TSLA',
    price: 218.40,
    description: 'Manufacturer of smart electric vehicles, residential energy systems, and battery tech.',
    sector: 'Consumer',
    marketCap: 'Large Cap',
  },
  {
    name: 'Nvidia AI Chipsets Corp.',
    symbol: 'NVDA',
    price: 842.15,
    description: 'Pioneer of graphics computing hardware and advanced artificial intelligence chips.',
    sector: 'Technology',
    marketCap: 'Mega Cap',
  },
  {
    name: 'JPMorgan Banking Group & Co.',
    symbol: 'JPM',
    price: 195.80,
    description: 'Investment banking, financial services, and asset management firm.',
    sector: 'Finance',
    marketCap: 'Large Cap',
  },
  {
    name: 'Johnson Healthcare & Medical',
    symbol: 'JNJ',
    price: 147.25,
    description: 'Global developer of pharmaceutical products and medical devices.',
    sector: 'Healthcare',
    marketCap: 'Large Cap',
  },
  {
    name: 'Exxon Energy Resources Corp.',
    symbol: 'XOM',
    price: 114.90,
    description: 'Global exploration, production, and refining of petroleum products.',
    sector: 'Energy',
    marketCap: 'Large Cap',
  },
  {
    name: 'Metaverse Platforms Inc.',
    symbol: 'META',
    price: 465.10,
    description: 'Social networking applications and virtual reality systems provider.',
    sector: 'Technology',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Procter Consumer Goods Co.',
    symbol: 'PG',
    price: 163.45,
    description: 'Manufacturer of household brands and personal care products.',
    sector: 'Consumer',
    marketCap: 'Large Cap',
  },
  {
    name: 'United Health Insurance Group',
    symbol: 'UNH',
    price: 485.60,
    description: 'Provider of diversified healthcare benefits and medical services.',
    sector: 'Healthcare',
    marketCap: 'Mega Cap',
  },
  {
    name: 'Caterpillar Industrials Inc.',
    symbol: 'CAT',
    price: 312.80,
    description: 'Manufacturer of heavy machinery, industrial equipment, and engines.',
    sector: 'Industrial',
    marketCap: 'Large Cap',
  },
  {
    name: 'NextEra Renewables Inc.',
    symbol: 'NEE',
    price: 72.15,
    description: 'Leader in clean energy generation, wind projects, and utility systems.',
    sector: 'Utilities',
    marketCap: 'Large Cap',
  },
  {
    name: 'Prologis Properties Inc.',
    symbol: 'PLD',
    price: 122.50,
    description: 'Industrial real estate investment trust focused on logistics hubs.',
    sector: 'Real Estate',
    marketCap: 'Large Cap',
  },
];

/**
 * Generate simulated 30-day price history for a stock
 */
const generatePriceHistory = (basePrice) => {
  const history = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const fluctuation = basePrice * (0.9 + Math.random() * 0.2);
    history.push({
      price: parseFloat(fluctuation.toFixed(2)),
      date,
    });
  }
  // Set last entry to current price
  history[history.length - 1].price = basePrice;
  return history;
};

/**
 * Main seed function
 */
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Stock.deleteMany({});
    await Transaction.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@tradepro.com',
      password: 'admin123',
      role: 'admin',
      balance: 100000,
    });
    console.log('👤 Admin user created: admin@tradepro.com / admin123');

    // Create demo user
    const demoUser = await User.create({
      name: 'Demo Trader',
      email: 'demo@tradepro.com',
      password: 'demo123',
      role: 'user',
      balance: 10000,
    });
    console.log('👤 Demo user created: demo@tradepro.com / demo123');

    // Create stocks with price history
    const stocks = [];
    for (const stockData of sampleStocks) {
      const priceHistory = generatePriceHistory(stockData.price);
      const stock = await Stock.create({
        ...stockData,
        previousPrice: priceHistory[priceHistory.length - 2].price,
        priceHistory,
      });
      stocks.push(stock);
    }
    console.log(`📈 Created ${stocks.length} sample stocks`);

    // Give demo user some initial holdings
    const appleStock = stocks.find((s) => s.symbol === 'AAPL');
    const msftStock = stocks.find((s) => s.symbol === 'MSFT');
    const tslaStock = stocks.find((s) => s.symbol === 'TSLA');

    if (appleStock && msftStock && tslaStock) {
      demoUser.holdings = [
        { stock: appleStock._id, quantity: 10, avgBuyPrice: 170.5 },
        { stock: msftStock._id, quantity: 5, avgBuyPrice: 365.0 },
        { stock: tslaStock._id, quantity: 8, avgBuyPrice: 240.0 },
      ];

      // Adjust balance to reflect purchases
      const totalSpent =
        170.5 * 10 + 365.0 * 5 + 240.0 * 8;
      demoUser.balance = 10000 - totalSpent + 5000; // Give some extra for demo
      await demoUser.save();

      // Create sample transactions
      await Transaction.create([
        {
          user: demoUser._id,
          stock: appleStock._id,
          type: 'BUY',
          quantity: 10,
          pricePerShare: 170.5,
          totalAmount: 1705.0,
          balanceAfter: 8295.0,
        },
        {
          user: demoUser._id,
          stock: msftStock._id,
          type: 'BUY',
          quantity: 5,
          pricePerShare: 365.0,
          totalAmount: 1825.0,
          balanceAfter: 6470.0,
        },
        {
          user: demoUser._id,
          stock: tslaStock._id,
          type: 'BUY',
          quantity: 8,
          pricePerShare: 240.0,
          totalAmount: 1920.0,
          balanceAfter: 4550.0,
        },
      ]);
      console.log('💼 Demo user holdings and transactions created');
    }

    console.log('\n✅ Database seeded successfully!\n');
    console.log('╔═══════════════════════════════════════╗');
    console.log('║  Login Credentials:                   ║');
    console.log('║  Admin: admin@tradepro.com / admin123 ║');
    console.log('║  Demo:  demo@tradepro.com / demo123   ║');
    console.log('╚═══════════════════════════════════════╝\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
