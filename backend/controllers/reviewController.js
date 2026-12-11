const Review = require('../models/Review');
const Movie = require('../models/Movie');
const { recalculateMovieRating } = require('../utils/ratingHelper');

/**
 * @desc    Create a review for a movie
 * @route   POST /api/reviews
 * @access  Private
 */
const createReview = async (req, res, next) => {
  try {
    const { movieId, rating, comment } = req.body;

    const movie = await Movie.findById(movieId);
    if (!movie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    const existingReview = await Review.findOne({
      userId: req.user._id,
      movieId,
    });

    if (existingReview) {
      res.status(409);
      return next(
        new Error('You have already reviewed this movie. Please edit your existing review.')
      );
    }

    const review = await Review.create({
      userId: req.user._id,
      movieId,
      rating: Number(rating),
      comment,
    });

    await recalculateMovieRating(movieId);

    const populatedReview = await Review.findById(review._id).populate(
      'userId',
      'name role'
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reviews for a specific movie
 * @route   GET /api/reviews/:movieId
 * @access  Public
 */
const getMovieReviews = async (req, res, next) => {
  try {
    const { movieId } = req.params;

    const reviews = await Review.find({ movieId })
      .populate('userId', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reviews across the platform (Admin moderation)
 * @route   GET /api/reviews
 * @access  Private/Admin
 */
const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('userId', 'name email role')
      .populate('movieId', 'title poster')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user's own review
 * @route   PUT /api/reviews/:id
 * @access  Private
 */
const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      return next(new Error('Review not found'));
    }

    if (review.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('You can only edit your own reviews'));
    }

    if (req.body.rating !== undefined) {
      review.rating = Number(req.body.rating);
    }
    if (req.body.comment !== undefined) {
      review.comment = req.body.comment;
    }

    await review.save();
    await recalculateMovieRating(review.movieId);

    const updatedReview = await Review.findById(review._id).populate(
      'userId',
      'name role'
    );

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      review: updatedReview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a review (owner or admin)
 * @route   DELETE /api/reviews/:id
 * @access  Private
 */
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      return next(new Error('Review not found'));
    }

    const isOwner = review.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403);
      return next(new Error('Not authorized to delete this review'));
    }

    const movieId = review.movieId;
    await Review.findByIdAndDelete(req.params.id);
    await recalculateMovieRating(movieId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getMovieReviews,
  getAllReviews,
  updateReview,
  deleteReview,
};
