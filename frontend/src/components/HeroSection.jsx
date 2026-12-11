import { useEffect, useState } from 'react';
import { Bookmark, Check, Clock, Info, Play, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDuration, formatReleaseYear } from '../assets/constants';
import { useWatchlist } from '../hooks/useWatchlist';
import TrailerModal from './TrailerModal';

const HeroSection = ({ featuredMovies = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    if (featuredMovies.length <= 1 || trailerOpen) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featuredMovies.length, trailerOpen]);

  if (!featuredMovies.length) return null;

  const movie = featuredMovies[activeIndex] || featuredMovies[0];
  const saved = isInWatchlist(movie._id);

  return (
    <>
      <section className="hero-section">
        <img
          src={movie.backdrop || movie.poster}
          alt={movie.title}
          className="hero-backdrop"
          onError={(e) => {
            e.currentTarget.src = '/media/posters/fallback-poster.svg';
          }}
        />
        <div className="hero-overlay" />

        <div className="container">
          <div className="hero-content">
            <div>
              <div className="hero-badge">
                <Sparkles size={14} /> Featured Spotlight
              </div>

              <h1 className="hero-title">{movie.title}</h1>

              <div className="hero-meta">
                <span className="imdb-badge">
                  <Star size={14} fill="currentColor" />
                  {movie.averageRating ? movie.averageRating.toFixed(1) : 'N/A'} / 5
                </span>
                <span>{formatReleaseYear(movie.releaseDate)}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={15} /> {formatDuration(movie.duration)}
                </span>
                <div className="genre-pills" style={{ marginTop: 0, paddingTop: 0 }}>
                  {(movie.genre || []).map((g) => (
                    <span key={g} className="genre-pill">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <p className="hero-description">{movie.description}</p>

              <div className="hero-actions">
                <button
                  type="button"
                  className="btn btn-lg btn-primary"
                  onClick={() => setTrailerOpen(true)}
                >
                  <Play size={18} fill="currentColor" /> Watch Trailer
                </button>
                <Link
                  to={`/movies/${movie._id}`}
                  className="btn btn-lg btn-secondary"
                >
                  <Info size={18} /> Movie Details
                </Link>
                <button
                  type="button"
                  className="btn btn-lg btn-outline"
                  onClick={() => toggleWatchlist(movie)}
                >
                  {saved ? <Check size={18} /> : <Bookmark size={18} />}
                  {saved ? 'In Watchlist' : 'Add to Watchlist'}
                </button>
              </div>

              {featuredMovies.length > 1 && (
                <div className="hero-dots" aria-label="Featured slides">
                  {featuredMovies.map((item, idx) => (
                    <button
                      key={item._id}
                      type="button"
                      className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show featured movie ${item.title}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <Link to={`/movies/${movie._id}`} className="hero-poster-card">
              <img
                src={movie.poster}
                alt={movie.title}
                onError={(e) => {
                  e.currentTarget.src = '/media/posters/fallback-poster.svg';
                }}
              />
            </Link>
          </div>
        </div>
      </section>

      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        title={movie.title}
        trailerUrl={movie.trailerUrl}
      />
    </>
  );
};

export default HeroSection;
