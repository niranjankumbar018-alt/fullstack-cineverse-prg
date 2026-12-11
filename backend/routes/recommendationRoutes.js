const express = require('express');
const {
  getRecommendations,
  getSimilarMovies,
} = require('../controllers/recommendationController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getRecommendations);
router.get('/:movieId', getSimilarMovies);

module.exports = router;
