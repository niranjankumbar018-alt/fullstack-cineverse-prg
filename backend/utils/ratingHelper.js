const mongoose = require('mongoose');
const Review = require('../models/Review');
const Movie = require('../models/Movie');

/**
 * Recalculates and saves averageRating and totalReviews for a movie.
 * @param {string|mongoose.Types.ObjectId} movieId
 */
const recalculateMovieRating = async (movieId) => {
  const objectId = new mongoose.Types.ObjectId(movieId);

  const stats = await Review.aggregate([
    { $match: { movieId: objectId } },
    {
      $group: {
        _id: '$movieId',
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await Movie.findByIdAndUpdate(movieId, {
      averageRating: Number(stats[0].averageRating.toFixed(1)),
      totalReviews: stats[0].totalReviews,
    });
  } else {
    await Movie.findByIdAndUpdate(movieId, {
      averageRating: 0,
      totalReviews: 0,
    });
  }
};

module.exports = { recalculateMovieRating };
