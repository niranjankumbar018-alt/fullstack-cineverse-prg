import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  Flame,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { GENRE_LIST } from '../assets/constants';
import HeroSection from '../components/HeroSection';
import MovieRow from '../components/MovieRow';
import MovieCard from '../components/MovieCard';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { MovieCardSkeleton } from '../components/LoadingSpinner';
import { getMovies } from '../services/movieService';
import { getRecommendations } from '../services/recommendationService';
import { useAuth } from '../hooks/useAuth';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [latest, setLatest] = useState([]);
  const [recommended, setRecommended] = useState([]);

  const [selectedGenre, setSelectedGenre] = useState('Sci-Fi');
  const [genreMovies, setGenreMovies] = useState([]);
  const [genreLoading, setGenreLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [
        featuredRes,
        trendingRes,
        popularRes,
        topRatedRes,
        latestRes,
        recRes,
      ] = await Promise.all([
        getMovies({ category: 'featured', limit: 5 }),
        getMovies({ category: 'trending', limit: 8 }),
        getMovies({ sort: 'popularity', limit: 8 }),
        getMovies({ sort: 'rating', limit: 8 }),
        getMovies({ sort: 'latest', limit: 8 }),
        getRecommendations({ limit: 8 }),
      ]);

      const featuredList = featuredRes.movies || [];
      setFeatured(
        featuredList.length > 0 ? featuredList : (popularRes.movies || []).slice(0, 4)
      );
      setTrending(trendingRes.movies || []);
      setPopular(popularRes.movies || []);
      setTopRated(topRatedRes.movies || []);
      setLatest(latestRes.movies || []);
      setRecommended(recRes.recommendations || []);
    } catch (err) {
      setError(err.message || 'Failed to load movies.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  useEffect(() => {
    const loadGenreSection = async () => {
      setGenreLoading(true);
      try {
        const res = await getMovies({ genre: selectedGenre, limit: 8 });
        setGenreMovies(res.movies || []);
      } catch {
        setGenreMovies([]);
      } finally {
        setGenreLoading(false);
      }
    };
    loadGenreSection();
  }, [selectedGenre]);

  return (
    <div>
      {!loading && featured.length > 0 && <HeroSection featuredMovies={featured} />}

      <div className="container">
        <ErrorBanner message={error} onRetry={loadHomeData} />
      </div>

      <MovieRow
        kicker="Hot Right Now"
        title="Trending Movies"
        icon={TrendingUp}
        movies={trending}
        loading={loading}
        exploreLink="/discover?sort=popularity"
      />

      <MovieRow
        kicker={isAuthenticated ? 'Tailored to Your Taste' : 'Curated Discovery'}
        title="Recommended For You"
        icon={Sparkles}
        movies={recommended}
        loading={loading}
        exploreLink="/recommendations"
        showReason
      />

      <MovieRow
        kicker="Audience Favorites"
        title="Popular Movies"
        icon={Flame}
        movies={popular}
        loading={loading}
        exploreLink="/discover?sort=popularity"
      />

      <MovieRow
        kicker="Critically Acclaimed"
        title="Top Rated Movies"
        icon={Award}
        movies={topRated}
        loading={loading}
        exploreLink="/discover?sort=rating"
      />

      <MovieRow
        kicker="Fresh in Theaters"
        title="Latest Releases"
        icon={Calendar}
        movies={latest}
        loading={loading}
        exploreLink="/discover?sort=latest"
      />

      {/* Movie Category Section */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div className="section-title-group">
              <span className="section-kicker">Browse By Category</span>
              <h2 className="section-title">
                <Layers size={22} color="#a855f7" />
                Explore {selectedGenre} Cinema
              </h2>
            </div>
          </div>

          <div className="genre-filter-bar" role="tablist" aria-label="Movie Genres">
            {GENRE_LIST.map((genre) => (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={selectedGenre === genre}
                className={`chip-btn ${selectedGenre === genre ? 'active' : ''}`}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>

          {genreLoading ? (
            <MovieCardSkeleton count={4} />
          ) : genreMovies.length === 0 ? (
            <EmptyState
              title={`No ${selectedGenre} movies found`}
              description="Try another genre above or browse the full catalog."
            />
          ) : (
            <div className="movies-grid">
              {genreMovies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
