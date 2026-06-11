// ===========================================
// Trade Pro - Server Entry Point
// ===========================================
// Main server file that initializes Express, connects to MongoDB,
// and mounts all API routes

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express application
const app = express();

// ===========================================
// Middleware
// ===========================================

// Enable CORS for frontend communication
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ===========================================
// API Routes
// ===========================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Trade Pro API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount route modules
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stocks', require('./routes/stockRoutes'));
app.use('/api/trade', require('./routes/tradeRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// ===========================================
// Error Handling
// ===========================================

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: err.message }),
  });
});

// ===========================================
// Start Server
// ===========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════╗
  ║                                           ║
  ║   🚀 Trade Pro API Server                 ║
  ║   📡 Port: ${PORT}                          ║
  ║   🌍 Env: ${process.env.NODE_ENV || 'development'}                  ║
  ║   📊 API: http://localhost:${PORT}/api       ║
  ║                                           ║
  ╚═══════════════════════════════════════════╝
  `);
});
