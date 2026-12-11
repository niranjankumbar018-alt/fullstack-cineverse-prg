const express = require('express');
const { body } = require('express-validator');
const {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} = require('../controllers/watchlistController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', protect, getWatchlist);

router.post(
  '/',
  protect,
  [
    body('movieId').notEmpty().withMessage('Movie ID is required'),
    validateRequest,
  ],
  addToWatchlist
);

router.delete('/:movieId', protect, removeFromWatchlist);

module.exports = router;
