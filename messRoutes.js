const express = require('express');
const { getMessMenu, createMessMenu, updateMessMenu, deleteMessMenu } = require('../controllers/messController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, admin, getMessMenu)
  .post(protect, admin, createMessMenu);

router.route('/:id')
  .put(protect, admin, updateMessMenu)
  .delete(protect, admin, deleteMessMenu);

module.exports = router;