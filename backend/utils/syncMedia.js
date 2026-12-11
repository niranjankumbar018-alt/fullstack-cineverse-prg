const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const metadataByTitle = {
  Inception: {
    poster: '/media/posters/inception.jpg',
    backdrop: '/media/posters/inception.jpg',
    releaseDate: new Date('2010-07-16'),
    trailerUrl: 'https://www.youtube.com/embed/YoHD9XEInc0',
    production: {
      company: 'Legendary Pictures & Syncopy',
      country: 'United States',
      language: 'English',
      budget: '$160M',
    },
    popularityScore: 98,
    isFeatured: true,
    isTrending: true,
    castRoles: {
      'Leonardo DiCaprio': 'Dom Cobb',
      'Joseph Gordon-Levitt': 'Arthur',
      'Elliot Page': 'Ariadne',
    },
  },
  'The Dark Knight': {
    poster: '/media/posters/the-dark-knight.jpg',
    backdrop: '/media/posters/the-dark-knight.jpg',
    releaseDate: new Date('2008-07-18'),
    trailerUrl: 'https://www.youtube.com/embed/EXeTwQWrcwY',
    production: {
      company: 'Warner Bros. & Syncopy',
      country: 'United States',
      language: 'English',
      budget: '$185M',
    },
    popularityScore: 99,
    isFeatured: true,
    isTrending: true,
    castRoles: {
      'Christian Bale': 'Bruce Wayne / Batman',
      'Heath Ledger': 'The Joker',
    },
  },
  Interstellar: {
    poster: '/media/posters/interstellar.jpg',
    backdrop: '/media/posters/interstellar.jpg',
    releaseDate: new Date('2014-11-07'),
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    production: {
      company: 'Paramount & Syncopy',
      country: 'United States',
      language: 'English',
      budget: '$165M',
    },
    popularityScore: 97,
    isFeatured: true,
    isTrending: true,
    castRoles: {
      'Matthew McConaughey': 'Cooper',
      'Anne Hathaway': 'Amelia Brand',
    },
  },
  'The Shawshank Redemption': {
    poster: '/media/posters/shawshank-redemption.jpg',
    backdrop: '/media/posters/shawshank-redemption.jpg',
    releaseDate: new Date('1994-09-23'),
    trailerUrl: 'https://www.youtube.com/embed/6hB3S9bIaco',
    production: {
      company: 'Castle Rock Entertainment',
      country: 'United States',
      language: 'English',
      budget: '$25M',
    },
    popularityScore: 95,
    isFeatured: false,
    isTrending: false,
    castRoles: {
      'Tim Robbins': 'Andy Dufresne',
      'Morgan Freeman': 'Ellis Boyd Redding',
    },
  },
  'Pulp Fiction': {
    poster: '/media/posters/pulp-fiction.jpg',
    backdrop: '/media/posters/pulp-fiction.jpg',
    releaseDate: new Date('1994-10-14'),
    trailerUrl: 'https://www.youtube.com/embed/s7EdQ4FqbhY',
    production: {
      company: 'Miramax Films',
      country: 'United States',
      language: 'English',
      budget: '$8M',
    },
    popularityScore: 92,
    isFeatured: false,
    isTrending: false,
    castRoles: {
      'John Travolta': 'Vincent Vega',
      'Samuel L. Jackson': 'Jules Winnfield',
      'Uma Thurman': 'Mia Wallace',
    },
  },
  'The Matrix': {
    poster: '/media/posters/the-matrix.jpg',
    backdrop: '/media/posters/the-matrix.jpg',
    releaseDate: new Date('1999-03-31'),
    trailerUrl: 'https://www.youtube.com/embed/vKQi3bBA1y8',
    production: {
      company: 'Warner Bros. & Village Roadshow',
      country: 'United States',
      language: 'English',
      budget: '$63M',
    },
    popularityScore: 94,
    isFeatured: true,
    isTrending: true,
    castRoles: {
      'Keanu Reeves': 'Neo',
      'Laurence Fishburne': 'Morpheus',
    },
  },
  '3 Idiots': {
    poster: '/media/posters/3-idiots.jpg',
    backdrop: '/media/posters/3-idiots.jpg',
    releaseDate: new Date('2009-12-25'),
    trailerUrl: 'https://www.youtube.com/embed/K0eDlFX9GMc',
    production: {
      company: 'Vinod Chopra Films',
      country: 'India',
      language: 'Hindi',
      budget: '$8M',
    },
    popularityScore: 91,
    isFeatured: false,
    isTrending: true,
    castRoles: {
      'Aamir Khan': 'Rancho',
      'R. Madhavan': 'Farhan Qureshi',
      'Sharman Joshi': 'Raju Rastogi',
    },
  },
  'KGF: Chapter 1': {
    poster: '/media/posters/kgf-chapter-1.jpg',
    backdrop: '/media/posters/kgf-chapter-1.jpg',
    releaseDate: new Date('2018-12-21'),
    trailerUrl: 'https://www.youtube.com/embed/-KfsY-qwBS0',
    production: {
      company: 'Hombale Films',
      country: 'India',
      language: 'Kannada',
      budget: '$11M',
    },
    popularityScore: 93,
    isFeatured: true,
    isTrending: true,
    castRoles: {
      Yash: 'Rocky',
      'Srinidhi Shetty': 'Reena Desai',
    },
  },
  Parasite: {
    poster: '/media/posters/parasite.jpg',
    backdrop: '/media/posters/parasite.jpg',
    releaseDate: new Date('2019-05-30'),
    trailerUrl: 'https://www.youtube.com/embed/5xH0HfJHsaY',
    production: {
      company: 'Barunson E&A',
      country: 'South Korea',
      language: 'Korean',
      budget: '$15.5M',
    },
    popularityScore: 96,
    isFeatured: false,
    isTrending: true,
    castRoles: {
      'Song Kang-ho': 'Kim Ki-taek',
      'Choi Woo-shik': 'Kim Ki-woo',
    },
  },
  'Spirited Away': {
    poster: '/media/posters/spirited-away.jpg',
    backdrop: '/media/posters/spirited-away.jpg',
    releaseDate: new Date('2001-07-20'),
    trailerUrl: 'https://www.youtube.com/embed/ByXuk9QqQkk',
    production: {
      company: 'Studio Ghibli',
      country: 'Japan',
      language: 'Japanese',
      budget: '$19M',
    },
    popularityScore: 94,
    isFeatured: false,
    isTrending: true,
    castRoles: {
      'Rumi Hiiragi': 'Chihiro Ogino',
      'Miyu Irino': 'Haku',
    },
  },
};

const syncMovieMedia = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const col = mongoose.connection.db.collection('movies');
  const existing = await col.find().toArray();

  for (const doc of existing) {
    const meta = metadataByTitle[doc.title];
    if (!meta) continue;

    const normalizedCast = (doc.cast || []).map((c) => {
      const name = typeof c === 'string' ? c : c.name;
      return { name, role: meta.castRoles[name] || 'Cast' };
    });

    await col.updateOne(
      { _id: doc._id },
      {
        $set: {
          poster: meta.poster,
          backdrop: meta.backdrop,
          description: doc.description || doc.plot || '',
          genre:
            Array.isArray(doc.genre) && doc.genre.length
              ? doc.genre
              : doc.genres || [],
          duration: doc.duration || doc.runtime || 120,
          releaseDate: doc.releaseDate || meta.releaseDate,
          cast: normalizedCast,
          production: doc.production || meta.production,
          trailerUrl: doc.trailerUrl || meta.trailerUrl,
          popularityScore: doc.popularityScore || meta.popularityScore,
          isFeatured: meta.isFeatured,
          isTrending: meta.isTrending,
          averageRating:
            doc.averageRating !== undefined
              ? doc.averageRating
              : doc.avgRating || 0,
          totalReviews:
            doc.totalReviews !== undefined
              ? doc.totalReviews
              : doc.ratingCount || 0,
        },
      }
    );
    console.log(`Updated ${doc.title} -> ${meta.poster}`);
  }

  await mongoose.disconnect();
};

syncMovieMedia().catch((err) => {
  console.error(err);
  process.exit(1);
});
