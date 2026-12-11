import { Bookmark, Check, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDuration, formatReleaseYear } from '../assets/constants';
import { useWatchlist } from '../hooks/useWatchlist';

const MovieCard = ({ movie, showReason = false }) => {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(movie._id);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(movie);
  };

  return (
    <article className="movie-card">
      <Link to={`/movies/${movie._id}`} className="movie-poster-wrap">
        <img
          src={movie.poster || '/media/posters/fallback-poster.svg'}
          alt={`${movie.title} poster`}
          className="movie-poster-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/media/posters/fallback-poster.svg';
          }}
        />
        <div className="movie-poster-overlay" />

        <span className="movie-rating-pill" title="Average Rating">
          <Star size={13} fill="currentColor" />
          {movie.averageRating ? movie.averageRating.toFixed(1) : 'New'}
        </span>

        <button
          type="button"
          className={`watchlist-icon-btn ${saved ? 'saved' : ''}`}
          onClick={handleWatchlistClick}
          title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          aria-label={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
        >
          {saved ? <Check size={16} /> : <Bookmark size={16} />}
        </button>
      </Link>

      <div className="movie-card-body">
        <Link to={`/movies/${movie._id}`}>
          <h3 className="movie-card-title">{movie.title}</h3>
        </Link>

        <div className="movie-card-meta">
          <span>{formatReleaseYear(movie.releaseDate)}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={12} /> {formatDuration(movie.duration)}
          </span>
        </div>

        <div className="genre-pills">
          {(movie.genre || []).slice(0, 2).map((g) => (
            <span key={g} className="genre-pill">
              {g}
            </span>
          ))}
        </div>

        {showReason && movie.recommendationReason && (
          <div className="reason-tag">{movie.recommendationReason}</div>
        )}
      </div>
    </article>
  );
};

export default MovieCard;
