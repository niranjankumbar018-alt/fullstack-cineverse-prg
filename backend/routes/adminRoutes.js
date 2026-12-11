const express = require('express');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');
const { getAllUsers } = require('../controllers/authController');
const { getAllReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.get('/reviews', getAllReviews);

router.get('/stats', async (req, res, next) => {
  try {
    const [totalUsers, totalMovies, totalReviews, totalWatchlists] =
      await Promise.all([
        User.countDocuments(),
        Movie.countDocuments(),
        Review.countDocuments(),
        Watchlist.countDocuments(),
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalMovies,
        totalReviews,
        totalWatchlists,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
