import { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  MessageSquare,
  Save,
  Shield,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { GENRE_LIST, formatFullDate } from '../assets/constants';
import { useAuth } from '../hooks/useAuth';
import { useWatchlist } from '../hooks/useWatchlist';
import { useToast } from '../hooks/useToast';
import { getUserProfile } from '../services/authService';
import MovieCard from '../components/MovieCard';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { watchlist, fetchWatchlist } = useWatchlist();
  const toast = useToast();

  const [profileData, setProfileData] = useState(null);
  const [name, setName] = useState(user?.name || '');
  const [favoriteGenres, setFavoriteGenres] = useState(
    user?.favoriteGenres || []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUserProfile();
      setProfileData(data);
      setName(data.user.name);
      setFavoriteGenres(data.user.favoriteGenres || []);
      await fetchWatchlist();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchWatchlist, toast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleGenre = (genre) => {
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), favoriteGenres });
      toast.success('Profile and genre interests updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading your profile..." />;
  }

  const userReviews = profileData?.reviews || [];

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
              <div
                className="user-avatar-sm"
                style={{ width: 64, height: 64, fontSize: '1.6rem' }}
              >
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <h1 className="page-title" style={{ marginBottom: 0 }}>
                    {user?.name}
                  </h1>
                  {user?.role === 'admin' && (
                    <span className="genre-pill" style={{ background: 'rgba(239,68,68,0.2)', color: '#fca5a5', borderColor: 'rgba(239,68,68,0.4)' }}>
                      <Shield size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                      Admin
                    </span>
                  )}
                </div>
                <p className="page-subtitle">
                  {user?.email} • Member since {formatFullDate(user?.createdAt)}
                </p>
              </div>
            </div>

            <Link to="/recommendations" className="btn btn-primary">
              <Sparkles size={16} /> View Recommendations
            </Link>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2rem' }}>
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <span className="info-box-label">Saved Watchlist</span>
              <div className="stat-value">{watchlist.length}</div>
            </div>
            <div className="stat-icon">
              <Bookmark size={22} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span className="info-box-label">Reviews Published</span>
              <div className="stat-value">{userReviews.length}</div>
            </div>
            <div className="stat-icon">
              <MessageSquare size={22} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <span className="info-box-label">Favorite Genres</span>
              <div className="stat-value">{favoriteGenres.length}</div>
            </div>
            <div className="stat-icon">
              <UserIcon size={22} />
            </div>
          </div>
        </div>

        {/* Account & Genre Preferences Form */}
        <section className="surface-card" style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.3rem' }}>
            Profile & Recommendation Preferences
          </h2>
          <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group" style={{ maxWidth: 420 }}>
              <label className="form-label" htmlFor="profile-name">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Favorite Genres (powers your personalized feed)</label>
              <div className="genre-filter-bar" style={{ marginBottom: 0 }}>
                {GENRE_LIST.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className={`chip-btn ${
                      favoriteGenres.includes(genre) ? 'active' : ''
                    }`}
                    onClick={() => toggleGenre(genre)}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </section>

        {/* Saved Watchlist */}
        <section style={{ marginBottom: '3rem' }}>
          <div className="section-header">
            <div className="section-title-group">
              <span className="section-kicker">Your Collection</span>
              <h2 className="section-title">
                <Bookmark size={22} color="#a855f7" />
                My Watchlist ({watchlist.length})
              </h2>
            </div>
          </div>

          {watchlist.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="Your watchlist is empty"
              description="Click the bookmark icon on any movie card to save it for later."
              action={
                <Link to="/discover" className="btn btn-primary">
                  Explore Movies
                </Link>
              }
            />
          ) : (
            <div className="movies-grid">
              {watchlist.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* User Review History */}
        <section>
          <div className="section-header">
            <div className="section-title-group">
              <span className="section-kicker">Your Activity</span>
              <h2 className="section-title">
                <MessageSquare size={22} color="#a855f7" />
                Your Reviews ({userReviews.length})
              </h2>
            </div>
          </div>

          {userReviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="You haven't reviewed any movies yet"
              description="Visit any movie's details page to leave a 1-to-5 star rating and review."
            />
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {userReviews.map((review) => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <Link
                      to={`/movies/${review.movieId?._id}`}
                      style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}
                    >
                      {review.movieId?.title || 'Movie'}
                    </Link>
                    <StarRating value={review.rating} size={16} />
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>{review.comment}</p>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Reviewed on {formatFullDate(review.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
