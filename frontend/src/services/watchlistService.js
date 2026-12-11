import api from './api';

export const getWatchlist = async () => {
  const { data } = await api.get('/watchlist');
  return data;
};

export const addToWatchlist = async (movieId) => {
  const { data } = await api.post('/watchlist', { movieId });
  return data;
};

export const removeFromWatchlist = async (movieId) => {
  const { data } = await api.delete(`/watchlist/${movieId}`);
  return data;
};
