const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');

/**
 * Helper to normalize cast input (supports array of strings or { name, role } objects).
 */
const normalizeCast = (castInput) => {
  if (!castInput) return [];
  if (typeof castInput === 'string') {
    return castInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((name) => ({ name, role: 'Cast' }));
  }
  if (Array.isArray(castInput)) {
    return castInput
      .map((member) => {
        if (typeof member === 'string') {
          return { name: member.trim(), role: 'Cast' };
        }
        if (member && member.name) {
          return {
            name: String(member.name).trim(),
            role: member.role ? String(member.role).trim() : 'Cast',
          };
        }
        return null;
      })
      .filter(Boolean);
  }
  return [];
};

/**
 * Helper to normalize genre input (supports array or comma-separated string).
 */
const normalizeGenres = (genreInput) => {
  if (Array.isArray(genreInput)) {
    return genreInput.map((g) => String(g).trim()).filter(Boolean);
  }
  if (typeof genreInput === 'string') {
    return genreInput
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Helper to build filter and sort queries from query parameters.
 */
const buildMovieQuery = (queryParams) => {
  const { genre, year, sort, category, q, title } = queryParams;
  const filter = {};

  const searchTerm = (q || title || '').trim();
  if (searchTerm) {
    filter.$or = [
      { title: { $regex: searchTerm, $options: 'i' } },
      { director: { $regex: searchTerm, $options: 'i' } },
      { 'cast.name': { $regex: searchTerm, $options: 'i' } },
    ];
  }

  if (genre && genre.toLowerCase() !== 'all') {
    filter.genre = { $regex: `^${genre.trim()}$`, $options: 'i' };
  }

  if (year && year !== 'all') {
    const numericYear = parseInt(year, 10);
    if (!Number.isNaN(numericYear)) {
      filter.releaseDate = {
        $gte: new Date(`${numericYear}-01-01T00:00:00.000Z`),
        $lte: new Date(`${numericYear}-12-31T23:59:59.999Z`),
      };
    }
  }

  if (category === 'featured') {
    filter.isFeatured = true;
  } else if (category === 'trending') {
    filter.isTrending = true;
  }

  let sortOption = { popularityScore: -1, averageRating: -1, createdAt: -1 };
  if (sort === 'rating' || category === 'top_rated') {
    sortOption = { averageRating: -1, totalReviews: -1, popularityScore: -1 };
  } else if (sort === 'popularity' || category === 'popular') {
    sortOption = { popularityScore: -1, averageRating: -1 };
  } else if (sort === 'latest' || category === 'latest') {
    sortOption = { releaseDate: -1 };
  } else if (sort === 'oldest') {
    sortOption = { releaseDate: 1 };
  } else if (sort === 'title') {
    sortOption = { title: 1 };
  }

  return { filter, sortOption };
};

/**
 * @desc    Get all movies with optional filtering, sorting, and pagination
 * @route   GET /api/movies
 * @access  Public
 */
const getMovies = async (req, res, next) => {
  try {
    const { filter, sortOption } = buildMovieQuery(req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort(sortOption).skip(skip).limit(limit),
      Movie.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: movies.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      movies,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search movies by title, director, or cast with optional filters
 * @route   GET /api/movies/search
 * @access  Public
 */
const searchMovies = async (req, res, next) => {
  try {
    const { filter, sortOption } = buildMovieQuery(req.query);
    const movies = await Movie.find(filter).sort(sortOption).limit(50);

    res.status(200).json({
      success: true,
      count: movies.length,
      movies,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single movie details by ID
 * @route   GET /api/movies/:id
 * @access  Public
 */
const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    res.status(200).json({
      success: true,
      movie,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new movie
 * @route   POST /api/movies
 * @access  Private/Admin
 */
const createMovie = async (req, res, next) => {
  try {
    const {
      title,
      description,
      poster,
      backdrop,
      releaseDate,
      genre,
      duration,
      director,
      cast,
      production,
      trailerUrl,
      popularityScore,
      isFeatured,
      isTrending,
    } = req.body;

    const genres = normalizeGenres(genre);
    if (genres.length === 0) {
      res.status(400);
      return next(new Error('Please specify at least one genre'));
    }

    const movie = await Movie.create({
      title,
      description,
      poster,
      backdrop: backdrop || poster,
      releaseDate,
      genre: genres,
      duration: Number(duration),
      director,
      cast: normalizeCast(cast),
      production: production || {},
      trailerUrl: trailerUrl || '',
      popularityScore: popularityScore !== undefined ? Number(popularityScore) : 75,
      isFeatured: Boolean(isFeatured),
      isTrending: Boolean(isTrending),
    });

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      movie,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update movie details
 * @route   PUT /api/movies/:id
 * @access  Private/Admin
 */
const updateMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    const updatableFields = [
      'title',
      'description',
      'poster',
      'backdrop',
      'releaseDate',
      'duration',
      'director',
      'production',
      'trailerUrl',
      'popularityScore',
      'isFeatured',
      'isTrending',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        movie[field] = req.body[field];
      }
    });

    if (req.body.genre !== undefined) {
      const genres = normalizeGenres(req.body.genre);
      if (genres.length === 0) {
        res.status(400);
        return next(new Error('Movie must have at least one genre'));
      }
      movie.genre = genres;
    }

    if (req.body.cast !== undefined) {
      movie.cast = normalizeCast(req.body.cast);
    }

    const updatedMovie = await movie.save();

    res.status(200).json({
      success: true,
      message: 'Movie updated successfully',
      movie: updatedMovie,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a movie and clean up related reviews & watchlists
 * @route   DELETE /api/movies/:id
 * @access  Private/Admin
 */
const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      res.status(404);
      return next(new Error('Movie not found'));
    }

    await Promise.all([
      Movie.findByIdAndDelete(req.params.id),
      Review.deleteMany({ movieId: req.params.id }),
      Watchlist.updateMany({}, { $pull: { movieIds: req.params.id } }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Movie and associated records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMovies,
  searchMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};
