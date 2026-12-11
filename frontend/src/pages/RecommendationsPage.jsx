import { useCallback, useEffect, useState } from 'react';
import { Sparkles, SlidersHorizontal } from 'lucide-react';
import { GENRE_LIST } from '../assets/constants';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getRecommendations } from '../services/recommendationService';
import MovieCard from '../components/MovieCard';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { MovieCardSkeleton } from '../components/LoadingSpinner';

const RecommendationsPage = () => {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const toast = useToast();

  const [selectedGenres, setSelectedGenres] = useState(
    user?.favoriteGenres || []
  );
  const [recommendations, setRecommendations] = useState([]);
  const [strategy, setStrategy] = useState('curated');
  const [loading, setLoading] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.favoriteGenres) {
      setSelectedGenres(user.favoriteGenres);
    }
  }, [user]);

  const loadRecommendations = useCallback(async (genresOverride = null) => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 12 };
      if (!isAuthenticated && genresOverride && genresOverride.length > 0) {
        params.genres = genresOverride.join(',');
      }
      const data = await getRecommendations(params);
      setRecommendations(data.recommendations || []);
      setStrategy(data.strategy || 'curated');
    } catch (err) {
      setError(err.message || 'Failed to generate recommendations.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadRecommendations(selectedGenres);
  }, [loadRecommendations]);

  const toggleGenre = async (genre) => {
    const next = selectedGenres.includes(genre)
      ? selectedGenres.filter((g) => g !== genre)
      : [...selectedGenres, genre];

    setSelectedGenres(next);

    if (isAuthenticated) {
      setSavingPrefs(true);
      try {
        await updateProfile({ favoriteGenres: next });
        toast.success('Updated your taste profile!');
        await loadRecommendations(next);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setSavingPrefs(false);
      }
    } else {
      await loadRecommendations(next);
    }
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Content-Based Recommendation Engine</span>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Sparkles size={30} color="#a855f7" />
            Personalized For You
          </h1>
          <p className="page-subtitle">
            {isAuthenticated
              ? 'Powered by your favorite genres, past star ratings, and saved watchlist.'
              : 'Select genres below to preview instant content-based recommendations, or sign in for full personalization.'}
          </p>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2rem' }}>
        <div className="surface-card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <SlidersHorizontal size={18} color="#a855f7" />
              <strong>Tune Your Genre Interests</strong>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {savingPrefs
                ? 'Saving preferences...'
                : `Active mode: ${strategy.toUpperCase()}`}
            </span>
          </div>

          <div className="genre-filter-bar" style={{ marginBottom: 0 }}>
            {GENRE_LIST.map((genre) => (
              <button
                key={genre}
                type="button"
                className={`chip-btn ${selectedGenres.includes(genre) ? 'active' : ''}`}
                onClick={() => toggleGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <ErrorBanner message={error} onRetry={() => loadRecommendations(selectedGenres)} />

        {loading ? (
          <MovieCardSkeleton count={8} />
        ) : recommendations.length === 0 ? (
          <EmptyState
            title="No recommendations available yet"
            description="Select a few favorite genres above or rate some movies to build your profile."
          />
        ) : (
          <div className="movies-grid">
            {recommendations.map((movie) => (
              <MovieCard key={movie._id} movie={movie} showReason />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationsPage;
