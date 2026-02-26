const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');




// ===============================
// GET all buildings (ADMIN)
// ===============================
router.get(
  '/',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    db.all('SELECT * FROM buildings', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch buildings' });
      }
      res.json(rows);
    });
  }
);


// ===============================
// GET buildings for MANAGER
// ===============================
router.get(
  '/my',
  authenticateToken,
  authorizeRoles('MANAGER'),
  (req, res) => {
    db.all(
      `
      SELECT b.*
      FROM buildings b
      JOIN building_managers bm ON bm.building_id = b.id
      WHERE bm.user_id = ?
      `,
      [req.user.id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to fetch buildings' });
        }
        res.json(rows);
      }
    );
  }
);

// ===============================
// GET buildings (USER - read only)
// ===============================
router.get(
  '/all',
  authenticateToken,
  authorizeRoles('USER'),
  (req, res) => {
    db.all('SELECT * FROM buildings', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to fetch buildings' });
      }
      res.json(rows);
    });
  }
);


// ===============================
// ASSIGN manager to building (ADMIN)
// ===============================
router.post(
  '/:id/managers',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    const buildingId = req.params.id;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'userId required' });
    }

    db.get(
      'SELECT role FROM users WHERE id = ?',
      [userId],
      (err, user) => {
        if (err || !user || user.role !== 'MANAGER') {
          return res.status(400).json({ message: 'User is not MANAGER' });
        }

        db.get(
          'SELECT id FROM building_managers WHERE user_id = ? AND building_id = ?',
          [userId, buildingId],
          (err, row) => {
            if (row) {
              return res.status(400).json({ message: 'Manager already assigned' });
            }

            db.run(
              'INSERT INTO building_managers (user_id, building_id) VALUES (?, ?)',
              [userId, buildingId],
              () => res.json({ message: 'Manager assigned to building' })
            );
          }
        );
      }
    );
  }
);


// ===============================
// UNASSIGN manager from building (ADMIN)
// ===============================
router.delete(
  '/:buildingId/managers/:managerId',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    const { buildingId, managerId } = req.params;

    db.run(
      'DELETE FROM building_managers WHERE building_id = ? AND user_id = ?',
      [buildingId, managerId],
      function (err) {
        if (err) {
          return res.status(500).json({ message: 'Failed to unassign manager' });
        }

        res.json({ message: 'Manager unassigned from building' });
      }
    );
  }
);


// ===============================
// GET buildings with assigned managers (ADMIN)
// ===============================
router.get(
  '/with-managers',
  authenticateToken,
  authorizeRoles('ADMIN'),
  (req, res) => {
    db.all(
      `
      SELECT 
        b.id AS building_id,
        b.name AS building_name,
        u.id AS manager_id,
        u.email AS manager_email
      FROM buildings b
      LEFT JOIN building_managers bm ON bm.building_id = b.id
      LEFT JOIN users u ON u.id = bm.user_id
      ORDER BY b.name
      `,
      [],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to load data' });
        }

        const result = {};

        rows.forEach(r => {
          if (!result[r.building_id]) {
            result[r.building_id] = {
              id: r.building_id,
              name: r.building_name,
              managers: []
            };
          }

          if (r.manager_id) {
            result[r.building_id].managers.push({
              id: r.manager_id,
              email: r.manager_email
            });
          }
        });

        res.json(Object.values(result));
      }
    );
  }
);

module.exports = router;
