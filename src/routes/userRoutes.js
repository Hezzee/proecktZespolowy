const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

// GET all users (ADMIN only)
router.get(
  '/',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    db.all(
  'SELECT id, first_name, last_name, email, role, status FROM users',
  [],
  (err, rows) => {
    res.json(rows);
  }
);

  }
);

// UPDATE user role (ADMIN only)
router.put(
  '/:id/role',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    const { role } = req.body;
    const { id } = req.params;

    if (!['ADMIN', 'MANAGER', 'USER'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    db.run(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id],
      function (err) {
        if (err) {
          return res.status(500).json({ message: 'Failed to update role' });
        }

        res.json({ message: 'Role updated' });
      }
    );
  }
);


// CREATE USER (ADMIN)
router.post(
  '/',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    const { first_name, last_name, email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const bcrypt = require('bcrypt');
    const hash = bcrypt.hashSync(password, 10);

    db.run(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`,
      [first_name, last_name, email, hash, role || 'USER'],
      function (err) {
        if (err) {
          return res.status(400).json({ message: 'User already exists' });
        }
        res.json({ message: 'User created' });
      }
    );
  }
);

// BLOCK / UNBLOCK USER
router.put(
  '/:id/status',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    const { status } = req.body;

    if (!['ACTIVE', 'BLOCKED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    db.run(
      'UPDATE users SET status = ? WHERE id = ?',
      [status, req.params.id],
      () => res.json({ message: 'Status updated' })
    );
  }
);



module.exports = router;
