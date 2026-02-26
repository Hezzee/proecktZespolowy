const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

// endpoint for external system (no auth)
router.post('/api/sensors/event', eventController.receiveEvent);

// TEST ALARM FROM ADMIN PANEL (no auth for now)
router.post('/api/admin/test-alarm', eventController.testAlarmForBuilding);

module.exports = router;
