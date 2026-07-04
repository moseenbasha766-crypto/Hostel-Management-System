const express = require('express');
const { getAttendance, markAttendance, updateAttendance, deleteAttendance } = require('../controllers/attendanceController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, admin, getAttendance)
  .post(protect, admin, markAttendance);

router.route('/:id')
  .put(protect, admin, updateAttendance)
  .delete(protect, admin, deleteAttendance);

module.exports = router;