const express = require('express');
const { getPayments, getPaymentById, createPayment, updatePayment, deletePayment } = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, admin, getPayments)
  .post(protect, admin, createPayment);

router.route('/:id')
  .get(protect, admin, getPaymentById)
  .put(protect, admin, updatePayment)
  .delete(protect, admin, deletePayment);

module.exports = router;