const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');
const { sampleMovies } = require('./seedData');
const { recalculateMovieRating } = require('./ratingHelper');

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
      Review.deleteMany({}),
      Watchlist.deleteMany({}),
      Movie.deleteMany({}),
      User.deleteMany({}),
    ]);

    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@cineverse.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
    const userEmail = process.env.SEED_USER_EMAIL || 'alex@cineverse.com';
    const userPassword = process.env.SEED_USER_PASSWORD || 'User@123';

    console.log('Creating demo Admin and User accounts...');
    const adminUser = await User.create({
      name: 'CineVerse Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      favoriteGenres: ['Sci-Fi', 'Thriller', 'Crime'],
    });

    const regularUser = await User.create({
      name: 'Alex Rivera',
      email: userEmail,
      password: userPassword,
      role: 'user',
      favoriteGenres: ['Sci-Fi', 'Action', 'Adventure'],
    });

    const criticUser = await User.create({
      name: 'Maya Patel',
      email: 'maya@cineverse.com',
      password: userPassword,
      role: 'user',
      favoriteGenres: ['Drama', 'Mystery', 'Romance'],
    });

    console.log('Inserting sample movies...');
    const createdMovies = await Movie.insertMany(sampleMovies);

    console.log('Seeding initial reviews and watchlists...');
    const reviewEntries = [
      {
        userId: regularUser._id,
        movieId: createdMovies[0]._id, // Quantum Horizon
        rating: 5,
        comment:
          'Breathtaking cosmic scale with an unforgettable emotional core. The sound design alone demands the biggest screen possible.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[0]._id,
        rating: 5,
        comment:
          'A masterclass in cerebral sci-fi filmmaking. Every frame feels deliberate and hauntingly beautiful.',
      },
      {
        userId: regularUser._id,
        movieId: createdMovies[1]._id, // Crimson Syndicate
        rating: 5,
        comment:
          'Relentless neo-noir pacing and razor-sharp choreography. Easily one of the finest action thrillers of the decade.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[2]._id, // Echoes of Solaris
        rating: 4,
        comment:
          'Hypnotic, atmospheric, and deeply thoughtful. Saoirse Ronan delivers a quietly devastating performance.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[3]._id, // The Last Symphony
        rating: 5,
        comment:
          'An extraordinary tribute to music and resilience. The final concert sequence left the entire theater breathless.',
      },
      {
        userId: regularUser._id,
        movieId: createdMovies[4]._id, // Shadow Protocol
        rating: 4,
        comment:
          'High-octane espionage thriller that never lets its foot off the gas.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[5]._id, // Velvet Alibi
        rating: 5,
        comment:
          'Clever, stylish, and packed with razor-sharp twists right up to the final jazz chord.',
      },
      {
        userId: regularUser._id,
        movieId: createdMovies[6]._id, // Aether & Ash
        rating: 5,
        comment:
          'Pure animated wonder. Gorgeous world-building with genuine heart.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[7]._id, // Midnight Frequencies
        rating: 4,
        comment:
          'Eerie, claustrophobic, and surprisingly moving horror mystery.',
      },
      {
        userId: adminUser._id,
        movieId: createdMovies[8]._id, // Glass Empire
        rating: 4,
        comment:
          'Taut dialogue and chilling relevance in the age of autonomous systems.',
      },
      {
        userId: regularUser._id,
        movieId: createdMovies[9]._id, // Grand Bazaar Heist
        rating: 4,
        comment:
          'Witty caper energy with sun-drenched Istanbul backdrops and great chemistry.',
      },
      {
        userId: adminUser._id,
        movieId: createdMovies[10]._id, // Neon Samurai
        rating: 5,
        comment:
          'A visual feast of cyberpunk world-building and heartfelt action.',
      },
      {
        userId: criticUser._id,
        movieId: createdMovies[11]._id, // Letters from Lisbon
        rating: 5,
        comment:
          'Warm, tender, and endlessly charming. A modern classic romance.',
      },
    ];

    await Review.insertMany(reviewEntries);

    // Recalculate movie ratings for all seeded movies
    await Promise.all(
      createdMovies.map((movie) => recalculateMovieRating(movie._id))
    );

    // Create sample watchlists
    await Watchlist.create({
      userId: regularUser._id,
      movieIds: [createdMovies[2]._id, createdMovies[10]._id, createdMovies[5]._id],
    });

    await Watchlist.create({
      userId: adminUser._id,
      movieIds: [createdMovies[0]._id, createdMovies[1]._id],
    });

    console.log('Seed complete!');
    console.log(`Movies seeded: ${createdMovies.length}`);
    console.log(`Admin login -> Email: ${adminEmail} | Password: ${adminPassword}`);
    console.log(`Demo User   -> Email: ${userEmail} | Password: ${userPassword}`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
