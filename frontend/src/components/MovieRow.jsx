import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';
import { MovieCardSkeleton } from './LoadingSpinner';

const MovieRow = ({
  kicker,
  title,
  icon: Icon,
  movies = [],
  loading = false,
  exploreLink,
  layout = 'scroll',
  showReason = false,
}) => {
  return (
    <section className="section-block">
      <div className="container">
        <div className="section-header">
          <div className="section-title-group">
            {kicker && <span className="section-kicker">{kicker}</span>}
            <h2 className="section-title">
              {Icon && <Icon size={22} color="#a855f7" />}
              {title}
            </h2>
          </div>
          {exploreLink && (
            <Link to={exploreLink} className="section-link">
              Explore All <ChevronRight size={17} />
            </Link>
          )}
        </div>

        {loading ? (
          <MovieCardSkeleton count={5} />
        ) : movies.length === 0 ? null : (
          <div className={layout === 'grid' ? 'movies-grid' : 'movies-row-scroll'}>
            {movies.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                showReason={showReason}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MovieRow;
