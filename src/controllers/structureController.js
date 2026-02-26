const db = require('../models/db');

// ADD FLOOR
exports.addFloor = (req, res) => {
  const { buildingId } = req.params;
  const { floor_number, description, barriers, notes } = req.body;

  if (floor_number === undefined) {
    return res.status(400).json({ message: 'floor_number is required' });
  }

  // 🔴 ПРОВЕРКА: есть ли уже такой этаж в этом здании
  const checkQuery = `
    SELECT id FROM floors
    WHERE building_id = ? AND floor_number = ?
  `;

  db.get(checkQuery, [buildingId, floor_number], (err, existing) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error' });
    }

    if (existing) {
      return res.status(400).json({
        message: `Floor ${floor_number} already exists in this building`
      });
    }

    // 🟢 ЕСЛИ ВСЁ ОК — добавляем этаж
    const insertQuery = `
      INSERT INTO floors (building_id, floor_number, description, barriers, notes)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.run(
      insertQuery,
      [buildingId, floor_number, description, barriers, notes],
      function (err) {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: 'Failed to add floor' });
        }

        res.status(201).json({
          message: 'Floor added',
          floorId: this.lastID
        });
      }
    );
  });
};


// ADD ROOM
exports.addRoom = (req, res) => {
  const { floorId } = req.params;
  const { name, order_index, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Room name required' });
  }

  const query = `
    INSERT INTO rooms (floor_id, name, order_index, description)
    VALUES (?, ?, ?, ?)
  `;

  db.run(
    query,
    [floorId, name, order_index || 0, description],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to add room' });
      }

      res.status(201).json({
        message: 'Room added',
        roomId: this.lastID
      });
    }
  );
};



// GET STRUCTURE
exports.getBuildingStructure = (req, res) => {
  const buildingId = req.params.id;

  const query = `
    SELECT
      f.id AS floor_id,
      f.floor_number,
      r.id AS room_id,
      r.name AS room_name
    FROM floors f
    LEFT JOIN rooms r ON r.floor_id = f.id
    WHERE f.building_id = ?
    ORDER BY f.floor_number
  `;

  db.all(query, [buildingId], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch structure' });
    }

    res.json(rows);
  });
};


// DELETE FLOOR (and its rooms)
exports.deleteFloor = (req, res) => {
  const { floorId } = req.params;

  // delete rooms first
  db.run(
    'DELETE FROM rooms WHERE floor_id = ?',
    [floorId],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to delete rooms' });
      }

      // delete floor
      db.run(
        'DELETE FROM floors WHERE id = ?',
        [floorId],
        function (err) {
          if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Failed to delete floor' });
          }

          res.json({ message: 'Floor deleted' });
        }
      );
    }
  );
};

// DELETE ROOM
exports.deleteRoom = (req, res) => {
  const { roomId } = req.params;

  db.run(
    'DELETE FROM rooms WHERE id = ?',
    [roomId],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Failed to delete room' });
      }

      res.json({ message: 'Room deleted' });
    }
  );
};
// GET ONE FLOOR WITH ROOMS
exports.getFloor = (req, res) => {
  const { floorId } = req.params;

  const query = `
    SELECT
      f.id AS floor_id,
      f.floor_number,
      r.id AS room_id,
      r.name AS room_name
    FROM floors f
    LEFT JOIN rooms r ON r.floor_id = f.id
    WHERE f.id = ?
    ORDER BY r.order_index
  `;

  db.all(query, [floorId], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch floor' });
    }

    res.json(rows);
  });
};
