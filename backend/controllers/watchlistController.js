const Watchlist = require('../models/Watchlist');
const Movie = require('../models/Movie');

/**
 * @desc    Get current user's watchlist
 * @route   GET /api/watchlist
 * @access  Private
 */
const getWatchlist = async (req, res, next) => {
  try {
    let watchlist = await Watchlist.findOne({ userId: req.user._id }).populate(
      'movieIds'
    );

    if (!watchlist) {
      watchlist = await Watchlist.create({ userId: req.user._id, movieIds: [] });
    }

    res.status(200).json({
      success: true,
      count: watchlist.movieIds.length,
      movies: watchlist.movieIds,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a movie to user's watchlist
 * @route   POST /api/watchlist
 * @access  Private
 */
const addToWatchlist = async (req, res, next) => {
  try {
    const { movieId } = req.body;

    const movie = await Movie.findById(movieId);
    if (!movie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    const watchlist = await Watchlist.findOneAndUpdate(
      { userId: req.user._id },
      { $addToSet: { movieIds: movieId } },
      { new: true, upsert: true }
    ).populate('movieIds');

    res.status(200).json({
      success: true,
      message: `${movie.title} added to your watchlist`,
      count: watchlist.movieIds.length,
      movies: watchlist.movieIds,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a movie from user's watchlist
 * @route   DELETE /api/watchlist/:movieId
 * @access  Private
 */
const removeFromWatchlist = async (req, res, next) => {
  try {
    const { movieId } = req.params;

    const watchlist = await Watchlist.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { movieIds: movieId } },
      { new: true }
    ).populate('movieIds');

    res.status(200).json({
      success: true,
      message: 'Movie removed from your watchlist',
      count: watchlist ? watchlist.movieIds.length : 0,
      movies: watchlist ? watchlist.movieIds : [],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
};
