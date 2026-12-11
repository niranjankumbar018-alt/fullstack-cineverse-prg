const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'cineverse_test_jwt_secret_key';
process.env.NODE_ENV = 'test';

const app = require('../server');
const User = require('../models/User');
const Movie = require('../models/Movie');
const { sampleMovies } = require('../utils/seedData');

let mongoServer;
let server;
let baseUrl;

const request = async (method, path, body = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();
  return { status: response.status, data };
};

const runTests = async () => {
  try {
    console.log('Starting MongoDB Memory Server for API integration tests...');
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
    console.log(`Test server listening on ${baseUrl}`);

    // Seed movies
    const seededMovies = await Movie.insertMany(sampleMovies);
    assert.strictEqual(seededMovies.length, 12, 'Should seed 12 sample movies');

    // 1. Health Check
    const health = await request('GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.success, true);
    console.log('PASS: GET /api/health');

    // 2. Register User
    const reg = await request('POST', '/api/auth/register', {
      name: 'Test Viewer',
      email: 'viewer@test.com',
      password: 'password123',
      favoriteGenres: ['Sci-Fi', 'Thriller'],
    });
    assert.strictEqual(reg.status, 201);
    assert.ok(reg.data.token, 'Should return JWT token');
    assert.strictEqual(reg.data.user.role, 'user');
    const userToken = reg.data.token;
    console.log('PASS: POST /api/auth/register');

    // 3. Login User
    const login = await request('POST', '/api/auth/login', {
      email: 'viewer@test.com',
      password: 'password123',
    });
    assert.strictEqual(login.status, 200);
    assert.ok(login.data.token);
    console.log('PASS: POST /api/auth/login');

    // 4. Profile
    const profile = await request('GET', '/api/auth/profile', null, userToken);
    assert.strictEqual(profile.status, 200);
    assert.strictEqual(profile.data.user.email, 'viewer@test.com');
    console.log('PASS: GET /api/auth/profile');

    // 5. Movie listing, search, filter, single movie
    const moviesRes = await request('GET', '/api/movies?genre=Sci-Fi&sort=latest');
    assert.strictEqual(moviesRes.status, 200);
    assert.ok(moviesRes.data.movies.length > 0);

    const searchRes = await request('GET', '/api/movies/search?q=Quantum');
    assert.strictEqual(searchRes.status, 200);
    assert.strictEqual(searchRes.data.movies[0].title, 'Quantum Horizon');

    const targetMovieId = searchRes.data.movies[0]._id;
    const singleRes = await request('GET', `/api/movies/${targetMovieId}`);
    assert.strictEqual(singleRes.status, 200);
    assert.strictEqual(singleRes.data.movie.title, 'Quantum Horizon');
    console.log('PASS: GET /api/movies, /api/movies/search, /api/movies/:id');

    // 6. Normal user blocked from Admin routes
    const forbiddenCreate = await request(
      'POST',
      '/api/movies',
      { title: 'Blocked' },
      userToken
    );
    assert.strictEqual(forbiddenCreate.status, 403);
    console.log('PASS: Role-based authorization blocks non-admin from POST /api/movies');

    // 7. Create Admin user and test Admin Movie CRUD
    await User.create({
      name: 'Admin Tester',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
    });
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@test.com',
      password: 'password123',
    });
    const adminToken = adminLogin.data.token;

    const createMovie = await request(
      'POST',
      '/api/movies',
      {
        title: 'Admin Test Odyssey',
        description: 'A test movie created via admin endpoint.',
        poster: '/media/posters/quantum-horizon.svg',
        backdrop: '/media/backdrops/quantum-horizon.svg',
        releaseDate: '2026-06-01',
        genre: ['Sci-Fi', 'Drama'],
        duration: 120,
        director: 'Jane Doe',
        cast: ['Actor One', 'Actor Two'],
      },
      adminToken
    );
    assert.strictEqual(createMovie.status, 201);
    const createdMovieId = createMovie.data.movie._id;

    const updateMovie = await request(
      'PUT',
      `/api/movies/${createdMovieId}`,
      { duration: 125 },
      adminToken
    );
    assert.strictEqual(updateMovie.status, 200);
    assert.strictEqual(updateMovie.data.movie.duration, 125);
    console.log('PASS: Admin POST & PUT /api/movies');

    // 8. Reviews CRUD + averageRating recalculation
    const createRev = await request(
      'POST',
      '/api/reviews',
      {
        movieId: targetMovieId,
        rating: 5,
        comment: 'Incredible sci-fi journey!',
      },
      userToken
    );
    assert.strictEqual(createRev.status, 201);
    const reviewId = createRev.data.review._id;

    const movieAfterRev = await request('GET', `/api/movies/${targetMovieId}`);
    assert.strictEqual(movieAfterRev.data.movie.averageRating, 5);
    assert.strictEqual(movieAfterRev.data.movie.totalReviews, 1);

    const updateRev = await request(
      'PUT',
      `/api/reviews/${reviewId}`,
      { rating: 4, comment: 'Updated thoughtful review.' },
      userToken
    );
    assert.strictEqual(updateRev.status, 200);

    const movieAfterUpdateRev = await request('GET', `/api/movies/${targetMovieId}`);
    assert.strictEqual(movieAfterUpdateRev.data.movie.averageRating, 4);

    const getRevs = await request('GET', `/api/reviews/${targetMovieId}`);
    assert.strictEqual(getRevs.status, 200);
    assert.strictEqual(getRevs.data.reviews.length, 1);
    console.log('PASS: Reviews CRUD and movie rating aggregation');

    // 9. Watchlist CRUD
    const addWatch = await request(
      'POST',
      '/api/watchlist',
      { movieId: createdMovieId },
      userToken
    );
    assert.strictEqual(addWatch.status, 200);
    assert.strictEqual(addWatch.data.movies.length, 1);

    const getWatch = await request('GET', '/api/watchlist', null, userToken);
    assert.strictEqual(getWatch.status, 200);
    assert.strictEqual(getWatch.data.movies.length, 1);

    const delWatch = await request(
      'DELETE',
      `/api/watchlist/${createdMovieId}`,
      null,
      userToken
    );
    assert.strictEqual(delWatch.status, 200);
    assert.strictEqual(delWatch.data.movies.length, 0);
    console.log('PASS: Watchlist GET, POST, DELETE');

    // 10. Recommendations
    const recPersonalized = await request('GET', '/api/recommendations', null, userToken);
    assert.strictEqual(recPersonalized.status, 200);
    assert.strictEqual(recPersonalized.data.strategy, 'personalized');
    assert.ok(recPersonalized.data.recommendations.length > 0);

    const recSimilar = await request('GET', `/api/recommendations/${targetMovieId}`);
    assert.strictEqual(recSimilar.status, 200);
    assert.ok(recSimilar.data.movies.length > 0);
    console.log('PASS: Content-based recommendations & similar movies');

    // 11. Admin user list & review deletion & movie deletion
    const adminUsers = await request('GET', '/api/admin/users', null, adminToken);
    assert.strictEqual(adminUsers.status, 200);
    assert.strictEqual(adminUsers.data.users.length, 2);

    const delRev = await request('DELETE', `/api/reviews/${reviewId}`, null, adminToken);
    assert.strictEqual(delRev.status, 200);

    const delMovie = await request(
      'DELETE',
      `/api/movies/${createdMovieId}`,
      null,
      adminToken
    );
    assert.strictEqual(delMovie.status, 200);
    console.log('PASS: Admin user list, review moderation, and movie deletion');

    console.log('\nALL BACKEND API INTEGRATION TESTS PASSED!');
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
  }
};

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
