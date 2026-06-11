// ===========================================
// Trade Pro - Authentication Middleware
// ===========================================
// Protects routes by verifying JWT tokens
// Also provides role-based access control

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect middleware - Verifies JWT token from Authorization header
 * Attaches the authenticated user to req.user
 * Usage: router.get('/protected', protect, controller)
 */
const protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // If no token found, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized - No token provided',
    });
  }

  try {
    // Verify the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude password)
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized - User not found',
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized - Invalid token',
    });
  }
};

/**
 * Admin middleware - Restricts access to admin users only
 * Must be used AFTER the protect middleware
 * Usage: router.get('/admin-only', protect, admin, controller)
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied - Admin privileges required',
    });
  }
};

module.exports = { protect, admin };
