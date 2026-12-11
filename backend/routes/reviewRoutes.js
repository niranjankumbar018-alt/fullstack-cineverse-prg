const express = require('express');
const { body } = require('express-validator');
const {
  createReview,
  getMovieReviews,
  getAllReviews,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

// Admin moderation endpoint to view all reviews
router.get('/', protect, authorize('admin'), getAllReviews);

router.post(
  '/',
  protect,
  [
    body('movieId').notEmpty().withMessage('Movie ID is required'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .trim()
      .isLength({ min: 3, max: 1000 })
      .withMessage('Comment must be between 3 and 1000 characters'),
    validateRequest,
  ],
  createReview
);

router.get('/:movieId', getMovieReviews);

router.put(
  '/:id',
  protect,
  [
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ min: 3, max: 1000 })
      .withMessage('Comment must be between 3 and 1000 characters'),
    validateRequest,
  ],
  updateReview
);

router.delete('/:id', protect, deleteReview);

module.exports = router;
