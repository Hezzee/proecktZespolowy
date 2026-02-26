const db = require('../models/db');

// назначение менеджера зданию
exports.assignManagerToBuilding = (req, res) => {
  const { buildingId } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: 'userId required' });
  }

  const query = `
    INSERT INTO building_managers (user_id, building_id)
    VALUES (?, ?)
  `;

  db.run(query, [userId, buildingId], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to assign manager' });
    }

    res.json({ message: 'Manager assigned to building' });
  });
};
