const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');

const safeString = (value) => (typeof value === 'string' ? value.trim() : '');
const safeLower = (value) => safeString(value).toLowerCase();

const normalizeGenreArray = (genreField) => {
  if (Array.isArray(genreField)) {
    return genreField.map(safeString).filter(Boolean);
  }
  if (typeof genreField === 'string') {
    return genreField
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }
  return [];
};

const extractCastNames = (castField) => {
  if (!Array.isArray(castField)) return [];
  return castField
    .map((member) =>
      typeof member === 'string' ? safeLower(member) : safeLower(member?.name)
    )
    .filter(Boolean);
};

/**
 * @desc    Get personalized content-based movie recommendations
 * @route   GET /api/recommendations
 * @access  Public (personalized when JWT is provided)
 */
const getRecommendations = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
    const allMovies = await Movie.find();

    if (allMovies.length === 0) {
      return res.status(200).json({
        success: true,
        strategy: 'empty',
        count: 0,
        recommendations: [],
      });
    }

    const genreWeights = {};
    const directorWeights = {};
    const excludeMovieIds = new Set();
    let strategy = 'curated';

    // Allow optional query-param genres for guests exploring genre preferences
    if (req.query.genres) {
      const requestedGenres = String(req.query.genres)
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
      requestedGenres.forEach((g) => {
        const key = safeLower(g);
        if (key) genreWeights[key] = (genreWeights[key] || 0) + 3;
      });
      if (requestedGenres.length > 0) strategy = 'genre-selected';
    }

    // If user is authenticated, factor in favoriteGenres, ratings, and watchlist
    if (req.user) {
      strategy = 'personalized';

      // 1. User's selected favorite genres
      normalizeGenreArray(req.user.favoriteGenres).forEach((g) => {
        const key = safeLower(g);
        if (key) genreWeights[key] = (genreWeights[key] || 0) + 3.5;
      });

      // 2. User's past ratings & reviews
      const [userReviews, userWatchlist] = await Promise.all([
        Review.find({ userId: req.user._id }).populate('movieId'),
        Watchlist.findOne({ userId: req.user._id }).populate('movieIds'),
      ]);

      userReviews.forEach((rev) => {
        if (!rev.movieId) return;
        excludeMovieIds.add(rev.movieId._id.toString());

        const genres = normalizeGenreArray(rev.movieId.genre);
        const director = safeLower(rev.movieId.director);

        if (rev.rating >= 4) {
          const boost = (rev.rating - 2) * 1.5; // +3 for 4★, +4.5 for 5★
          genres.forEach((g) => {
            const key = safeLower(g);
            if (key) genreWeights[key] = (genreWeights[key] || 0) + boost;
          });
          if (director) {
            directorWeights[director] = (directorWeights[director] || 0) + 2;
          }
        } else if (rev.rating === 3) {
          genres.forEach((g) => {
            const key = safeLower(g);
            if (key) genreWeights[key] = (genreWeights[key] || 0) + 0.5;
          });
        } else if (rev.rating <= 2) {
          genres.forEach((g) => {
            const key = safeLower(g);
            if (key) genreWeights[key] = (genreWeights[key] || 0) - 1.5;
          });
        }
      });

      // 3. User's watchlist movies signal positive interest
      if (userWatchlist && Array.isArray(userWatchlist.movieIds)) {
        userWatchlist.movieIds.forEach((movie) => {
          if (!movie) return;
          normalizeGenreArray(movie.genre).forEach((g) => {
            const key = safeLower(g);
            if (key) genreWeights[key] = (genreWeights[key] || 0) + 1.5;
          });
        });
      }
    }

    const hasUserSignals =
      Object.keys(genreWeights).length > 0 || Object.keys(directorWeights).length > 0;

    // Score candidate movies
    let candidates = allMovies.filter(
      (movie) => !excludeMovieIds.has(movie._id.toString())
    );
    if (candidates.length === 0) {
      candidates = allMovies;
    }

    const scored = candidates.map((movie) => {
      let contentScore = 0;
      const matchedGenres = [];

      normalizeGenreArray(movie.genre).forEach((g) => {
        const weight = genreWeights[safeLower(g)] || 0;
        contentScore += weight;
        if (weight > 0) matchedGenres.push(g);
      });

      const directorKey = safeLower(movie.director);
      const directorBonus = directorWeights[directorKey] || 0;
      contentScore += directorBonus;

      const qualityTieBreaker =
        (movie.averageRating || 0) * 0.6 + ((movie.popularityScore || 50) / 100) * 1.4;

      const finalScore = hasUserSignals
        ? contentScore + qualityTieBreaker * 0.5
        : qualityTieBreaker;

      let reason = 'Critically acclaimed audience favorite';
      if (matchedGenres.length > 0 && directorBonus > 0) {
        reason = `Matches your taste in ${matchedGenres.slice(0, 2).join(' & ')} and ${movie.director}`;
      } else if (matchedGenres.length > 0) {
        reason = `Recommended for your interest in ${matchedGenres.slice(0, 2).join(' & ')}`;
      } else if (movie.isTrending) {
        reason = 'Trending across CineVerse';
      }

      return {
        movie,
        score: Number(finalScore.toFixed(2)),
        reason,
      };
    });

    scored.sort((a, b) => b.score - a.score);

    const recommendations = scored.slice(0, limit).map((item) => ({
      ...item.movie.toObject(),
      recommendationReason: item.reason,
      matchScore: item.score,
    }));

    res.status(200).json({
      success: true,
      strategy: hasUserSignals ? strategy : 'curated',
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get content-based similar movies for a given movie
 * @route   GET /api/recommendations/:movieId
 * @access  Public
 */
const getSimilarMovies = async (req, res, next) => {
  try {
    const targetMovie = await Movie.findById(req.params.movieId);
    if (!targetMovie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    const otherMovies = await Movie.find({ _id: { $ne: targetMovie._id } });

    const targetGenres = new Set(
      normalizeGenreArray(targetMovie.genre).map(safeLower).filter(Boolean)
    );
    const targetCast = new Set(extractCastNames(targetMovie.cast));
    const targetDirector = safeLower(targetMovie.director);
    const targetYear = targetMovie.releaseDate
      ? new Date(targetMovie.releaseDate).getFullYear()
      : NaN;

    const scored = otherMovies.map((candidate) => {
      let score = 0;
      const sharedGenres = [];

      normalizeGenreArray(candidate.genre).forEach((g) => {
        if (targetGenres.has(safeLower(g))) {
          score += 3;
          sharedGenres.push(g);
        }
      });

      if (targetDirector && safeLower(candidate.director) === targetDirector) {
        score += 2.5;
      }

      extractCastNames(candidate.cast).forEach((actorName) => {
        if (targetCast.has(actorName)) {
          score += 1.5;
        }
      });

      const candidateYear = candidate.releaseDate
        ? new Date(candidate.releaseDate).getFullYear()
        : NaN;
      if (!Number.isNaN(targetYear) && !Number.isNaN(candidateYear) && Math.abs(candidateYear - targetYear) <= 5) {
        score += 0.5;
      }

      score += (candidate.averageRating || 0) * 0.3;

      const reason =
        sharedGenres.length > 0
          ? `Similar ${sharedGenres.slice(0, 2).join(' & ')} vibe`
          : candidate.director
            ? `Directed by ${candidate.director}`
            : 'Recommended match';

      return {
        movie: candidate,
        score,
        reason,
      };
    });

    scored.sort((a, b) => b.score - a.score);

    const similarMovies = scored.slice(0, 6).map((item) => ({
      ...item.movie.toObject(),
      recommendationReason: item.reason,
    }));

    res.status(200).json({
      success: true,
      count: similarMovies.length,
      movies: similarMovies,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecommendations,
  getSimilarMovies,
};
