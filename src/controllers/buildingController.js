const db = require('../models/db');

exports.createBuilding = (req, res) => {
  const { name, address, description, alert_email } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Building name is required' });
  }

  const query = `
    INSERT INTO buildings (name, address, description, alert_email)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [name, address, description, alert_email], function (err) {
    if (err) {
      return res.status(500).json({ message: 'Failed to create building' });
    }

    res.status(201).json({
      message: 'Building created',
      buildingId: this.lastID
    });
  });
};

exports.getBuildings = (req, res) => {
  const { role, id: userId } = req.user;

  let query = '';
  let params = [];

  if (role === 'MANAGER') {
    // менеджер видит только свои здания
    query = `
      SELECT b.*
      FROM buildings b
      JOIN building_managers bm ON bm.building_id = b.id
      WHERE bm.user_id = ?
    `;
    params = [userId];
  } else {
    // ADMIN и USER видят все здания
    query = `SELECT * FROM buildings`;
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch buildings' });
    }

    res.json(rows);
  });
};
