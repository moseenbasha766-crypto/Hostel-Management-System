const express = require('express');
const { getComplaints, getComplaintById, createComplaint, updateComplaintStatus, deleteComplaint } = require('../controllers/complaintController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, admin, getComplaints)
  .post(protect, admin, createComplaint);

router.route('/:id')
  .get(protect, admin, getComplaintById)
  .put(protect, admin, updateComplaintStatus)
  .delete(protect, admin, deleteComplaint);

module.exports = router;