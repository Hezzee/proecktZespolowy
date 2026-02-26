const express = require('express');
const router = express.Router();

const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const adminController = require('../controllers/adminController');

// защита: только ADMIN
router.use(authenticateToken);
router.use(authorizeRoles('ADMIN'));

// назначение менеджера зданию
router.post(
  '/buildings/:buildingId/managers',
  adminController.assignManagerToBuilding
);

module.exports = router;
