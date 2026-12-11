# CineVerse — Full-Stack Movie Discovery & Recommendation Platform

**CineVerse** is a modern, dark-themed, responsive full-stack movie discovery and personalized recommendation web application built with **React.js**, **Node.js**, **Express.js**, **MongoDB Atlas (Mongoose)**, **JWT**, **bcrypt**, and **Axios**.

---

## Features

- **Home Discovery Hub**: Hero featured spotlight carousel, Trending Movies, Personalized Recommendations, Popular Movies, Top-Rated Movies, Latest Releases, and interactive Genre Category Explorer.
- **Movie Discovery**: Real-time debounced search by title/director/cast, filtering by genre and release year, and sorting by popularity, rating, release date, or title.
- **Movie Details Page**: High-impact poster & backdrop, IMDb-style star rating badge, release date, duration, genres, director, star cast cards, production details, embedded trailer modal, community reviews, and content-based similar movie suggestions.
- **Authentication & User Profile**: Secure registration and login with `bcryptjs` password hashing and `JWT` tokens, protected routes, customizable favorite genres, saved watchlist, and personal review history.
- **Rating & Review System**: 1–5 star ratings, create/edit/delete own reviews, live MongoDB aggregation recalculating each movie's `averageRating` and `totalReviews`.
- **Watchlist**: Add/remove movies across any page with persistent storage in MongoDB's `Watchlists` collection.
- **Content-Based Recommendation Engine**: Personalized recommendations weighted by favorite genres, rated movies (high ratings boost genres/directors; low ratings reduce affinity), and watchlist interests, plus movie-to-movie similarity matching.
- **Admin Dashboard**: Role-based access (`admin`) to add, edit, and delete movies, inspect registered users, and moderate/remove inappropriate reviews.

---

## Project Folder Structure

```text
CineVerse/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile, admin users
│   │   ├── movieController.js      # Movie CRUD, search, filter, sort
│   │   ├── reviewController.js     # Reviews CRUD + rating recalculation
│   │   ├── watchlistController.js  # User watchlist CRUD
│   │   └── recommendationController.js # Content-based recommendations
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect, optionalAuth, role authorize
│   │   ├── errorMiddleware.js      # 404 & centralized error handler
│   │   └── validateMiddleware.js   # express-validator error formatter
│   ├── models/
│   │   ├── User.js                 # User schema + bcrypt pre-save hook
│   │   ├── Movie.js                # Movie schema + search/sort indexes
│   │   ├── Review.js               # Review schema + unique user/movie index
│   │   └── Watchlist.js            # Watchlist schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── movieRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── watchlistRoutes.js
│   │   ├── recommendationRoutes.js
│   │   └── adminRoutes.js
│   ├── tests/
│   │   └── api.test.js             # Automated API integration tests
│   ├── utils/
│   │   ├── generateToken.js        # JWT token generator
│   │   ├── ratingHelper.js         # Movie rating aggregation helper
│   │   ├── seedData.js             # Sample 12-movie catalog
│   │   ├── seed.js                 # Database seeder script
│   │   └── generateMedia.js        # Generates SVG posters & backdrops
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express app entry point
│
├── frontend/
│   ├── public/media/               # Movie posters & widescreen backdrops
│   ├── src/
│   │   ├── assets/constants.js     # Genre list & date/duration formatters
│   │   ├── components/             # Navbar, HeroSection, MovieCard, ReviewSection, etc.
│   │   ├── context/                # AuthContext, WatchlistContext, ToastContext
│   │   ├── hooks/                  # useAuth, useWatchlist, useToast, useDebounce
│   │   ├── pages/                  # Home, Discover, MovieDetails, Recommendations, Profile, Admin, Auth
│   │   ├── routes/                 # ProtectedRoute & AdminRoute
│   │   ├── services/               # Axios client & API service modules
│   │   ├── App.css                 # Dark cinematic theme & responsive layout
│   │   ├── App.jsx                 # Route definitions & providers
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## MongoDB Atlas Setup Guide

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Create a **Free M0 Cluster**.
3. Under **Security → Database Access**, create a database user with a username and strong password (give it **Read and write to any database**).
4. Under **Security → Network Access**, add your current IP address (or `0.0.0.0/0` for development testing).
5. Click **Database → Connect → Drivers**, copy the connection string, and update `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/cineverse?retryWrites=true&w=majority
   JWT_SECRET=your_long_random_jwt_secret_here
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173
   ```

---

## How to Install & Run

### 1. Backend Setup

```bash
cd backend
npm install
```

Seed your MongoDB Atlas database with 12 sample movies, sample reviews, watchlists, and demo user/admin accounts:

```bash
npm run seed
```

Start the backend API server:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The React frontend runs on `http://localhost:5173`.

### 3. Run Automated Backend Tests

```bash
cd backend
npm test
```

---

## REST API Endpoints

| Domain | Method | Endpoint | Access |
| :--- | :--- | :--- | :--- |
| Auth | `POST` | `/api/auth/register` | Public |
| Auth | `POST` | `/api/auth/login` | Public |
| Auth | `GET` | `/api/auth/profile` | Private |
| Auth | `PUT` | `/api/auth/profile` | Private |
| Movies | `GET` | `/api/movies` | Public |
| Movies | `GET` | `/api/movies/search` | Public |
| Movies | `GET` | `/api/movies/:id` | Public |
| Movies | `POST` | `/api/movies` | Admin |
| Movies | `PUT` | `/api/movies/:id` | Admin |
| Movies | `DELETE` | `/api/movies/:id` | Admin |
| Reviews | `GET` | `/api/reviews/:movieId` | Public |
| Reviews | `POST` | `/api/reviews` | Private |
| Reviews | `PUT` | `/api/reviews/:id` | Private (Owner) |
| Reviews | `DELETE` | `/api/reviews/:id` | Private (Owner / Admin) |
| Watchlist | `GET` | `/api/watchlist` | Private |
| Watchlist | `POST` | `/api/watchlist` | Private |
| Watchlist | `DELETE` | `/api/watchlist/:movieId` | Private |
| Recommendations | `GET` | `/api/recommendations` | Public / Personalized |
| Recommendations | `GET` | `/api/recommendations/:movieId` | Public |
| Admin | `GET` | `/api/admin/users` | Admin |
| Admin | `GET` | `/api/admin/reviews` | Admin |
| Admin | `GET` | `/api/admin/stats` | Admin |
