const mongoose = require('mongoose');

const castMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      default: 'Cast',
      trim: true,
    },
  },
  { _id: false }
);

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Movie description is required'],
      trim: true,
    },
    poster: {
      type: String,
      required: [true, 'Poster image URL is required'],
      trim: true,
    },
    backdrop: {
      type: String,
      required: [true, 'Backdrop image URL is required'],
      trim: true,
    },
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required'],
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Movie must have at least one genre',
      },
    },
    duration: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [1, 'Duration must be positive'],
    },
    director: {
      type: String,
      required: [true, 'Director name is required'],
      trim: true,
    },
    cast: {
      type: [castMemberSchema],
      default: [],
    },
    production: {
      company: {
        type: String,
        default: 'CineVerse Studios',
        trim: true,
      },
      country: {
        type: String,
        default: 'United States',
        trim: true,
      },
      language: {
        type: String,
        default: 'English',
        trim: true,
      },
      budget: {
        type: String,
        default: 'N/A',
        trim: true,
      },
    },
    trailerUrl: {
      type: String,
      default: '',
      trim: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    popularityScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster filtering & search
movieSchema.index({ title: 'text', description: 'text', director: 'text' });
movieSchema.index({ genre: 1, releaseDate: -1 });
movieSchema.index({ averageRating: -1, popularityScore: -1 });

module.exports = mongoose.model('Movie', movieSchema);
