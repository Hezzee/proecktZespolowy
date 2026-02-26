const jwt = require('jsonwebtoken');
const db = require('../models/db');

exports.authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'secret123', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }

    
    db.get(
      'SELECT status FROM users WHERE id = ?',
      [user.id],
      (err, row) => {
        if (err) {
          return res.status(500).json({ message: 'Database error' });
        }

        if (row && row.status === 'BLOCKED') {
          return res.status(403).json({ message: 'Account is blocked' });
        }

        req.user = user;
        next();
      }
    );
  });
};


exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};
