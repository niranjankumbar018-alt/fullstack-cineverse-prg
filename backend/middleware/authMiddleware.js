const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes: verifies Bearer JWT token and attaches req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401);
      return next(new Error('Not authorized. Missing authentication token.'));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401);
      return next(new Error('Not authorized. User no longer exists.'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Not authorized. Invalid or expired token.'));
  }
};

/**
 * Optional auth: attaches req.user if a valid Bearer token is present,
 * otherwise continues as a guest without throwing an error.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Ignore invalid optional tokens and treat as guest
  }
  next();
};

/**
 * Role-based authorization middleware.
 * Example: authorize('admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(
          `Access denied. Required role: ${roles.join(' or ')}.`
        )
      );
    }
    next();
  };
};

module.exports = { protect, optionalAuth, authorize };
