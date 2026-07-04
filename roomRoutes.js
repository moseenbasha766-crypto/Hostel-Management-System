const express = require('express');
const { getRooms, getAvailableRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/available', protect, admin, getAvailableRooms);
router.route('/')
  .get(protect, admin, getRooms)
  .post(protect, admin, createRoom);

router.route('/:id')
  .get(protect, admin, getRoomById)
  .put(protect, admin, updateRoom)
  .delete(protect, admin, deleteRoom);

module.exports = router;