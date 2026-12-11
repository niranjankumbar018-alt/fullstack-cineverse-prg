import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, RotateCcw, Search } from 'lucide-react';
import { GENRE_LIST } from '../assets/constants';
import { useDebounce } from '../hooks/useDebounce';
import { getMovies, searchMovies } from '../services/movieService';
import MovieCard from '../components/MovieCard';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { MovieCardSkeleton } from '../components/LoadingSpinner';

const YEARS = [
  '2026',
  '2025',
  '2024',
  '2023',
  '2022',
  '2021',
  '2020',
  '2019',
  '2018',
  '2014',
  '2010',
  '2009',
  '2008',
  '2001',
  '1999',
  '1994',
];

const DiscoverPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [year, setYear] = useState(searchParams.get('year') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(query, 350);

  useEffect(() => {
    const urlQuery = searchParams.get('q');
    if (urlQuery !== null && urlQuery !== query) {
      setQuery(urlQuery);
    }
  }, [searchParams]);

  const fetchFilteredMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        sort,
        ...(genre !== 'all' && { genre }),
        ...(year !== 'all' && { year }),
      };

      const data = debouncedQuery.trim()
        ? await searchMovies({ q: debouncedQuery.trim(), ...params })
        : await getMovies(params);

      setMovies(data.movies || []);
    } catch (err) {
      setError(err.message || 'Could not load movies.');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, genre, year, sort]);

  useEffect(() => {
    fetchFilteredMovies();
  }, [fetchFilteredMovies]);

  const handleReset = () => {
    setQuery('');
    setGenre('all');
    setYear('all');
    setSort('popularity');
    setSearchParams({});
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">CineVerse Catalog</span>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Compass size={30} color="#a855f7" />
            Discover Movies
          </h1>
          <p className="page-subtitle">
            Search by title, filter by genre or release year, and sort by ratings or popularity.
          </p>
        </div>
      </section>

      <div className="container">
        <div className="filters-panel">
          <div className="form-group">
            <label className="form-label" htmlFor="discover-search">
              Search Title, Director, or Cast
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                color="#94a3b8"
                style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="discover-search"
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.4rem' }}
                placeholder="e.g. Quantum Horizon, Nolan..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="discover-genre">
              Genre
            </label>
            <select
              id="discover-genre"
              className="form-select"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              <option value="all">All Genres</option>
              {GENRE_LIST.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="discover-year">
              Release Year
            </label>
            <select
              id="discover-year"
              className="form-select"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="all">All Years</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="discover-sort">
              Sort By
            </label>
            <select
              id="discover-sort"
              className="form-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="latest">Latest Releases</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            title="Reset all filters"
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        <ErrorBanner message={error} onRetry={fetchFilteredMovies} />

        {loading ? (
          <MovieCardSkeleton count={8} />
        ) : movies.length === 0 ? (
          <EmptyState
            title="No matching movies found"
            description="Try clearing a filter or searching for another title."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleReset}
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.92rem' }}>
              Showing <strong>{movies.length}</strong> movie{movies.length !== 1 ? 's' : ''}
            </p>
            <div className="movies-grid">
              {movies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DiscoverPage;
