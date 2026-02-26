const db = require('../models/db');
const emailService = require('../services/emailService');

// 🔥 Virtual sensor for admin test alarms
const TEST_SENSOR_ID = 89;

/**
 * EVENT FROM SENSOR (REAL SENSOR)
 */
exports.receiveEvent = (req, res) => {
  const { sensor_id, location, event_type } = req.body;

  if (!sensor_id || !event_type) {
    return res.status(400).json({ message: 'sensor_id and event_type required' });
  }

  db.get(
    `
    SELECT s.*, b.name AS building_name, b.alert_email
    FROM sensors s
    LEFT JOIN buildings b ON s.building_id = b.id
    WHERE s.external_id = ?
    `,
    [sensor_id],
    (err, sensor) => {
      if (err || !sensor) {
        return res.status(404).json({ message: 'Sensor not found' });
      }

      db.run(
        `
        INSERT INTO events (sensor_id, event_type, location, status, email_sent)
        VALUES (?, ?, ?, 'NEW', 0)
        `,
        [sensor.id, event_type, location],
        function (err) {
          if (err) {
            return res.status(500).json({ message: 'Failed to save event' });
          }

          const eventId = this.lastID;
          const targetEmail = sensor.alert_email || 'alerts@test.com';

          emailService
            .sendAlertEmail({
              to: targetEmail,
              subject: `ALERT: ${event_type} (${sensor.building_name || 'Unknown building'})`,
              text: `
Building: ${sensor.building_name || 'UNKNOWN'}
Sensor: ${sensor.external_id}
Type: ${event_type}
Location: ${location || sensor.location_description}
Time: ${new Date().toISOString()}
              `
            })
            .then(() => {
              db.run(
                `UPDATE events SET email_sent = 1, status = 'SENT' WHERE id = ?`,
                [eventId]
              );
            })
            .catch((e) => {
              console.error('Email error:', e.message);
            });

          res.status(201).json({
            message: 'Alarm event created',
            eventId
          });
        }
      );
    }
  );
};

/**
 * 🔥 TEST ALARM FROM ADMIN PANEL
 * Uses virtual sensor ADMIN_TEST (sensor_id = 89)
 */
exports.testAlarmForBuilding = (req, res) => {
  const { building_id } = req.body;

  if (!building_id) {
    return res.status(400).json({ message: 'building_id required' });
  }

  db.get(
    `SELECT * FROM buildings WHERE id = ?`,
    [building_id],
    (err, building) => {
      if (err || !building) {
        return res.status(404).json({ message: 'Building not found' });
      }

      db.run(
        `
        INSERT INTO events (sensor_id, event_type, location, status, email_sent)
        VALUES (?, 'TEST_ALARM', ?, 'NEW', 0)
        `,
        [TEST_SENSOR_ID, `ADMIN PANEL — ${building.name}`],
        function (err) {
          if (err) {
            return res.status(500).json({ message: 'Failed to create test alarm' });
          }

          const eventId = this.lastID;
          const targetEmail = building.alert_email || 'alerts@test.com';

          emailService
            .sendAlertEmail({
              to: targetEmail,
              subject: `TEST ALARM (${building.name})`,
              text: `
This is a TEST alarm triggered by ADMIN.

Building: ${building.name}
Address: ${building.address}
Time: ${new Date().toISOString()}
              `
            })
            .then(() => {
              db.run(
                `UPDATE events SET email_sent = 1, status = 'SENT' WHERE id = ?`,
                [eventId]
              );
            })
            .catch((e) => {
              console.error('Test alarm email error:', e.message);
            });

          res.status(201).json({
            message: 'Test alarm sent',
            eventId
          });
        }
      );
    }
  );
};
