const jwt = require('jsonwebtoken');

// Middleware to verify JWT token and protect routes
const authenticateToken = (req, res, next) => {
  // Get token from Authorization header (format: "Bearer <token>")
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // If no token provided, return error
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // Verify the token
  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    // If token is valid, attach user info to request and continue
    req.user = user;
    next();
  });
};

module.exports = { authenticateToken };
