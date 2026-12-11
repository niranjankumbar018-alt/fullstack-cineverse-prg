import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  Film,
  Play,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { formatDuration, formatFullDate } from '../assets/constants';
import { getMovieById } from '../services/movieService';
import { getMovieReviews } from '../services/reviewService';
import { getSimilarMovies } from '../services/recommendationService';
import { useWatchlist } from '../hooks/useWatchlist';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import TrailerModal from '../components/TrailerModal';
import ReviewSection from '../components/ReviewSection';
import MovieRow from '../components/MovieRow';

const MovieDetailsPage = () => {
  const { id } = useParams();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);

  const loadMovieDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [movieRes, reviewsRes, similarRes] = await Promise.all([
        getMovieById(id),
        getMovieReviews(id),
        getSimilarMovies(id),
      ]);
      setMovie(movieRes.movie);
      setReviews(reviewsRes.reviews || []);
      setSimilarMovies(similarRes.movies || []);
    } catch (err) {
      setError(err.message || 'Failed to load movie details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadMovieDetails();
  }, [loadMovieDetails]);

  const refreshMovieAndReviews = async () => {
    const [movieRes, reviewsRes] = await Promise.all([
      getMovieById(id),
      getMovieReviews(id),
    ]);
    setMovie(movieRes.movie);
    setReviews(reviewsRes.reviews || []);
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading movie details..." />;
  }

  if (error || !movie) {
    return (
      <div className="container" style={{ paddingTop: '3rem' }}>
        <ErrorBanner message={error || 'Movie not found'} onRetry={loadMovieDetails} />
      </div>
    );
  }

  const saved = isInWatchlist(movie._id);

  return (
    <div>
      {/* Hero Banner */}
      <section className="details-hero">
        <img
          src={movie.backdrop || movie.poster}
          alt={movie.title}
          className="details-backdrop"
          onError={(e) => {
            e.currentTarget.src = '/media/posters/fallback-poster.svg';
          }}
        />
        <div className="details-overlay" />

        <div className="container details-grid">
          <div className="details-poster">
            <img
              src={movie.poster}
              alt={`${movie.title} poster`}
              onError={(e) => {
                e.currentTarget.src = '/media/posters/fallback-poster.svg';
              }}
            />
          </div>

          <div>
            <div className="genre-pills" style={{ marginBottom: '0.75rem' }}>
              {(movie.genre || []).map((g) => (
                <span key={g} className="genre-pill">
                  {g}
                </span>
              ))}
            </div>

            <h1 className="hero-title" style={{ marginBottom: '0.5rem' }}>
              {movie.title}
            </h1>

            <div className="details-meta-row">
              <span className="imdb-badge">
                <Star size={15} fill="currentColor" />
                {movie.averageRating ? movie.averageRating.toFixed(1) : '0.0'} / 5
                <span style={{ fontWeight: 500, opacity: 0.85, marginLeft: '0.25rem' }}>
                  ({movie.totalReviews || 0} reviews)
                </span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={16} /> {formatFullDate(movie.releaseDate)}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={16} /> {formatDuration(movie.duration)}
              </span>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: 760 }}>
              {movie.description}
            </p>

            <div className="details-info-cards">
              <div className="info-box">
                <div className="info-box-label">Director</div>
                <div className="info-box-value">{movie.director}</div>
              </div>
              <div className="info-box">
                <div className="info-box-label">Production</div>
                <div className="info-box-value">
                  {movie.production?.company || 'CineVerse Studios'}
                </div>
              </div>
              <div className="info-box">
                <div className="info-box-label">Country & Language</div>
                <div className="info-box-value">
                  {movie.production?.country || 'USA'} •{' '}
                  {movie.production?.language || 'English'}
                </div>
              </div>
              <div className="info-box">
                <div className="info-box-label">Estimated Budget</div>
                <div className="info-box-value">
                  {movie.production?.budget || 'N/A'}
                </div>
              </div>
            </div>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-lg btn-primary"
                onClick={() => setTrailerOpen(true)}
              >
                <Play size={18} fill="currentColor" /> Watch Trailer
              </button>
              <button
                type="button"
                className={`btn btn-lg ${saved ? 'btn-secondary' : 'btn-outline'}`}
                onClick={() => toggleWatchlist(movie)}
              >
                {saved ? <Check size={18} /> : <Bookmark size={18} />}
                {saved ? 'Saved to Watchlist' : 'Add to Watchlist'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Star Cast */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div className="section-title-group">
              <span className="section-kicker">Top Billed</span>
              <h2 className="section-title">
                <Users size={22} color="#a855f7" />
                Star Cast
              </h2>
            </div>
          </div>

          {movie.cast && movie.cast.length > 0 ? (
            <div className="cast-grid">
              {movie.cast.map((member, index) => {
                const actorName =
                  typeof member === 'string' ? member : member?.name || 'Actor';
                const actorRole =
                  typeof member === 'string' ? 'Cast' : member?.role || 'Cast';
                return (
                  <div key={`${actorName}-${index}`} className="cast-card">
                    <div className="cast-avatar">
                      {actorName.charAt(0).toUpperCase() || <Film size={18} />}
                    </div>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                        {actorName}
                      </strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {actorRole}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Cast details unavailable.</p>
          )}
        </div>
      </section>

      {/* User Reviews & Ratings */}
      <ReviewSection
        movieId={movie._id}
        averageRating={movie.averageRating}
        totalReviews={movie.totalReviews}
        reviews={reviews}
        onReviewsChanged={refreshMovieAndReviews}
      />

      {/* Similar Movie Recommendations */}
      <MovieRow
        kicker="Content-Based Matches"
        title="Similar Movies You Might Like"
        icon={Sparkles}
        movies={similarMovies}
        layout="grid"
        showReason
      />

      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        title={movie.title}
        trailerUrl={movie.trailerUrl}
      />
    </div>
  );
};

export default MovieDetailsPage;
