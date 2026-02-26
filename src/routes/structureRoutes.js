const express = require('express');
const router = express.Router();

const structureController = require('../controllers/structureController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

// ADD FLOOR TO BUILDING
router.post(
  '/buildings/:buildingId/floors',
  authenticateToken,
  authorizeRoles('ADMIN', 'MANAGER'),
  structureController.addFloor
);

// GET BUILDING STRUCTURE
router.get(
  '/buildings/:id/structure',
  authenticateToken,
  structureController.getBuildingStructure
);

// ADD ROOM TO FLOOR
router.post(
  '/floors/:floorId/rooms',
  authenticateToken,
  authorizeRoles('ADMIN', 'MANAGER'),
  structureController.addRoom
);

// DELETE FLOOR (with rooms)
router.delete(
  '/floors/:floorId',
  authenticateToken,
  authorizeRoles('ADMIN', 'MANAGER'),
  structureController.deleteFloor
);

// DELETE ROOM
router.delete(
  '/rooms/:roomId',
  authenticateToken,
  authorizeRoles('ADMIN', 'MANAGER'),
  structureController.deleteRoom
);
// GET FLOOR WITH ROOMS
router.get(
  '/floors/:floorId',
  authenticateToken,
  structureController.getFloor
);


module.exports = router;
