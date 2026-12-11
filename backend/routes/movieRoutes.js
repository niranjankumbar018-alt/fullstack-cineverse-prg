const express = require('express');
const { body } = require('express-validator');
const {
  getMovies,
  searchMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movieController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

// IMPORTANT: '/search' must appear before '/:id'
router.get('/search', searchMovies);
router.get('/', getMovies);
router.get('/:id', getMovieById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Movie title is required'),
    body('description').trim().notEmpty().withMessage('Movie description is required'),
    body('poster').trim().notEmpty().withMessage('Poster URL is required'),
    body('backdrop').trim().notEmpty().withMessage('Backdrop URL is required'),
    body('releaseDate').isISO8601().withMessage('Valid release date is required'),
    body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive number'),
    body('director').trim().notEmpty().withMessage('Director is required'),
    validateRequest,
  ],
  createMovie
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('duration').optional().isInt({ min: 1 }).withMessage('Duration must be a positive number'),
    validateRequest,
  ],
  updateMovie
);

router.delete('/:id', protect, authorize('admin'), deleteMovie);

module.exports = router;
