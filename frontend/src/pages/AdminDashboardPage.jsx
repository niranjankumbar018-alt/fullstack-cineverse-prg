import { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Film,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { GENRE_LIST, formatFullDate, formatReleaseYear } from '../assets/constants';
import { useToast } from '../hooks/useToast';
import {
  getAdminReviews,
  getAdminStats,
  getAdminUsers,
} from '../services/adminService';
import {
  createMovie,
  deleteMovie,
  getMovies,
  updateMovie,
} from '../services/movieService';
import { deleteReview } from '../services/reviewService';
import LoadingSpinner from '../components/LoadingSpinner';
import StarRating from '../components/StarRating';

const EMPTY_FORM = {
  title: '',
  description: '',
  poster: '/media/posters/quantum-horizon.svg',
  backdrop: '/media/backdrops/quantum-horizon.svg',
  releaseDate: '2026-01-01',
  genre: ['Sci-Fi'],
  duration: 120,
  director: '',
  castText: '',
  company: 'CineVerse Studios',
  country: 'United States',
  language: 'English',
  budget: '$50M',
  trailerUrl: '',
  popularityScore: 80,
  isFeatured: false,
  isTrending: false,
};

const AdminDashboardPage = () => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('movies');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMovies: 0,
    totalReviews: 0,
    totalWatchlists: 0,
  });
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, moviesRes, usersRes, reviewsRes] = await Promise.all([
        getAdminStats(),
        getMovies({ limit: 100, sort: 'latest' }),
        getAdminUsers(),
        getAdminReviews(),
      ]);
      setStats(statsRes.stats);
      setMovies(moviesRes.movies || []);
      setUsers(usersRes.users || []);
      setReviews(reviewsRes.reviews || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const openCreateModal = () => {
    setEditingMovieId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (movie) => {
    setEditingMovieId(movie._id);
    setForm({
      title: movie.title || '',
      description: movie.description || '',
      poster: movie.poster || '',
      backdrop: movie.backdrop || '',
      releaseDate: movie.releaseDate
        ? new Date(movie.releaseDate).toISOString().split('T')[0]
        : '2026-01-01',
      genre: movie.genre || [],
      duration: movie.duration || 120,
      director: movie.director || '',
      castText: (movie.cast || [])
        .map((c) => (c.role && c.role !== 'Cast' ? `${c.name} (${c.role})` : c.name))
        .join(', '),
      company: movie.production?.company || 'CineVerse Studios',
      country: movie.production?.country || 'United States',
      language: movie.production?.language || 'English',
      budget: movie.production?.budget || 'N/A',
      trailerUrl: movie.trailerUrl || '',
      popularityScore: movie.popularityScore ?? 80,
      isFeatured: Boolean(movie.isFeatured),
      isTrending: Boolean(movie.isTrending),
    });
    setModalOpen(true);
  };

  const toggleFormGenre = (genre) => {
    setForm((prev) => ({
      ...prev,
      genre: prev.genre.includes(genre)
        ? prev.genre.filter((g) => g !== genre)
        : [...prev.genre, genre],
    }));
  };

  const parseCastText = (text) => {
    return text
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const match = entry.match(/^(.+?)\s*\((.+?)\)$/);
        if (match) {
          return { name: match[1].trim(), role: match[2].trim() };
        }
        return { name: entry, role: 'Cast' };
      });
  };

  const handleSaveMovie = async (e) => {
    e.preventDefault();
    if (form.genre.length === 0) {
      toast.error('Please select at least one genre.');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      poster: form.poster.trim(),
      backdrop: form.backdrop.trim() || form.poster.trim(),
      releaseDate: form.releaseDate,
      genre: form.genre,
      duration: Number(form.duration),
      director: form.director.trim(),
      cast: parseCastText(form.castText),
      production: {
        company: form.company.trim(),
        country: form.country.trim(),
        language: form.language.trim(),
        budget: form.budget.trim(),
      },
      trailerUrl: form.trailerUrl.trim(),
      popularityScore: Number(form.popularityScore),
      isFeatured: form.isFeatured,
      isTrending: form.isTrending,
    };

    try {
      if (editingMovieId) {
        await updateMovie(editingMovieId, payload);
        toast.success('Movie updated successfully!');
      } else {
        await createMovie(payload);
        toast.success('New movie added to CineVerse!');
      }
      setModalOpen(false);
      await loadDashboard();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMovie = async (movie) => {
    if (!window.confirm(`Delete "${movie.title}"? This also removes its reviews.`)) {
      return;
    }
    try {
      await deleteMovie(movie._id);
      toast.info(`Deleted "${movie.title}".`);
      await loadDashboard();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Remove this review permanently?')) return;
    try {
      await deleteReview(reviewId);
      toast.info('Review removed.');
      await loadDashboard();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Admin Control Center..." />;
  }

  return (
    <div>
      <section className="page-header">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="section-kicker">Administration</span>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <ShieldCheck size={30} color="#ef4444" />
              Admin Dashboard
            </h1>
            <p className="page-subtitle">
              Manage the movie catalog, review registered users, and moderate community reviews.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Add New Movie
          </button>
        </div>
      </section>

      <div className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <span className="info-box-label">Total Movies</span>
              <div className="stat-value">{stats.totalMovies}</div>
            </div>
            <div className="stat-icon">
              <Film size={22} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <span className="info-box-label">Registered Users</span>
              <div className="stat-value">{stats.totalUsers}</div>
            </div>
            <div className="stat-icon">
              <Users size={22} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <span className="info-box-label">User Reviews</span>
              <div className="stat-value">{stats.totalReviews}</div>
            </div>
            <div className="stat-icon">
              <MessageSquare size={22} />
            </div>
          </div>
        </div>

        <div className="tabs-bar">
          <button
            type="button"
            className={`chip-btn ${activeTab === 'movies' ? 'active' : ''}`}
            onClick={() => setActiveTab('movies')}
          >
            Movies ({movies.length})
          </button>
          <button
            type="button"
            className={`chip-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
          <button
            type="button"
            className={`chip-btn ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Moderate Reviews ({reviews.length})
          </button>
        </div>

        {activeTab === 'movies' && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Year</th>
                  <th>Genres</th>
                  <th>Rating</th>
                  <th>Director</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie._id}>
                    <td>
                      <strong>{movie.title}</strong>
                    </td>
                    <td>{formatReleaseYear(movie.releaseDate)}</td>
                    <td>{(movie.genre || []).join(', ')}</td>
                    <td>
                      {movie.averageRating ? movie.averageRating.toFixed(1) : '0.0'} ★ ({movie.totalReviews})
                    </td>
                    <td>{movie.director}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => openEditModal(movie)}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteMovie(movie)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Favorite Genres</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className="genre-pill">{u.role}</span>
                    </td>
                    <td>{(u.favoriteGenres || []).join(', ') || 'None'}</td>
                    <td>{formatFullDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Author</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((rev) => (
                  <tr key={rev._id}>
                    <td>
                      <strong>{rev.movieId?.title || 'Deleted Movie'}</strong>
                    </td>
                    <td>{rev.userId?.name || 'User'}</td>
                    <td>
                      <StarRating value={rev.rating} size={14} />
                    </td>
                    <td style={{ maxWidth: 320 }}>{rev.comment}</td>
                    <td>{formatFullDate(rev.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteReview(rev._id)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Movie Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingMovieId ? 'Edit Movie' : 'Add New Movie'}</h2>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveMovie}
              style={{ display: 'grid', gap: '1rem' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Movie Title *</label>
                  <input
                    className="form-input"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Director *</label>
                  <input
                    className="form-input"
                    value={form.director}
                    onChange={(e) => setForm({ ...form, director: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Poster URL *</label>
                  <input
                    className="form-input"
                    value={form.poster}
                    onChange={(e) => setForm({ ...form, poster: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Backdrop URL *</label>
                  <input
                    className="form-input"
                    value={form.backdrop}
                    onChange={(e) => setForm({ ...form, backdrop: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Release Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.releaseDate}
                    onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (mins) *</label>
                  <input
                    type="number"
                    min={1}
                    className="form-input"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Trailer Embed URL</label>
                  <input
                    className="form-input"
                    placeholder="https://www.youtube.com/embed/..."
                    value={form.trailerUrl}
                    onChange={(e) => setForm({ ...form, trailerUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Genres *</label>
                <div className="genre-filter-bar" style={{ marginBottom: 0 }}>
                  {GENRE_LIST.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`chip-btn ${form.genre.includes(g) ? 'active' : ''}`}
                      onClick={() => toggleFormGenre(g)}
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Star Cast (comma-separated, e.g. Emma Stone (Clara), Ryan Gosling)
                </label>
                <input
                  className="form-input"
                  value={form.castText}
                  onChange={(e) => setForm({ ...form, castText: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Production Company</label>
                  <input
                    className="form-input"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    className="form-input"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Budget</label>
                  <input
                    className="form-input"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured Hero Movie
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                  />
                  Trending Now
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingMovieId ? 'Update Movie' : 'Create Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
