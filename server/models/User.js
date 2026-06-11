// ===========================================
// Trade Pro - User Model
// ===========================================
// Defines the User schema for authentication and portfolio tracking

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // User's display name
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    // Unique email for login
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },

    // Hashed password
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default in queries
    },

    // User role - either 'user' or 'admin'
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    // Account balance for trading (default: $10,000)
    balance: {
      type: Number,
      default: 10000,
      min: [0, 'Balance cannot be negative'],
    },

    // Array of stock holdings
    holdings: [
      {
        stock: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Stock',
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        avgBuyPrice: {
          type: Number,
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  }
);

/**
 * Pre-save middleware: Hash password before saving to database
 * Only hashes if the password field has been modified
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Instance method: Compare entered password with hashed password
 * @param {string} enteredPassword - The plain text password to compare
 * @returns {boolean} - True if passwords match
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
