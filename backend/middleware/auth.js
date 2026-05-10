const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protects routes by verifying JWT token.
 * Attaches the full user object to req.user.
 */
const protect = async (req, res, next) => {
  try {
    // Token comes in Authorization header: "Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password -otp');
    if (!user) {
      return res.status(401).json({ message: 'User not found. Token invalid.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

/**
 * Role-based access control middleware.
 * Usage: authorize('vendor') or authorize('customer', 'vendor')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. This route is for: ${roles.join(', ')}`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
