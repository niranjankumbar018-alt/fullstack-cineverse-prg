import { createContext, useCallback, useEffect, useState } from 'react';
import {
  addToWatchlist as addWatchlistApi,
  getWatchlist as getWatchlistApi,
  removeFromWatchlist as removeWatchlistApi,
} from '../services/watchlistService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export const WatchlistContext = createContext(null);

export const WatchlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWatchlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWatchlist([]);
      return;
    }
    setLoading(true);
    try {
      const data = await getWatchlistApi();
      setWatchlist(data.movies || []);
    } catch {
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const isInWatchlist = useCallback(
    (movieId) => watchlist.some((movie) => movie._id === movieId),
    [watchlist]
  );

  const toggleWatchlist = async (movie) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save movies to your watchlist.');
      return false;
    }

    const movieId = typeof movie === 'string' ? movie : movie._id;
    const exists = isInWatchlist(movieId);

    try {
      if (exists) {
        const data = await removeWatchlistApi(movieId);
        setWatchlist(data.movies || []);
        toast.info('Removed from your watchlist');
      } else {
        const data = await addWatchlistApi(movieId);
        setWatchlist(data.movies || []);
        toast.success(data.message || 'Added to your watchlist');
      }
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        loading,
        isInWatchlist,
        toggleWatchlist,
        fetchWatchlist,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};
