const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies JWT token and attaches user to req.user
 *
 * How it works:
 * 1. Reads the Authorization header (format: "Bearer <token>")
 * 2. Verifies the token signature using JWT_SECRET
 * 3. Decodes the payload to get user ID
 * 4. Fetches the user from DB and attaches to req.user
 * 5. Calls next() so the route handler can run
 */
const protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized — no token provided',
    });
  }

  try {
    // Verify token — throws if expired or tampered with
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user (without password) to request
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized — user no longer exists',
      });
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized — invalid or expired token',
    });
  }
};

/**
 * authorize — restricts access to specific roles
 * Usage: authorize('admin') or authorize('admin', 'moderator')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Role '${req.user.role}' is not allowed to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
