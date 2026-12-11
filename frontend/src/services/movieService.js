import api from './api';

export const getMovies = async (params = {}) => {
  const { data } = await api.get('/movies', { params });
  return data;
};

export const searchMovies = async (params = {}) => {
  const { data } = await api.get('/movies/search', { params });
  return data;
};

export const getMovieById = async (id) => {
  const { data } = await api.get(`/movies/${id}`);
  return data;
};

export const createMovie = async (payload) => {
  const { data } = await api.post('/movies', payload);
  return data;
};

export const updateMovie = async (id, payload) => {
  const { data } = await api.put(`/movies/${id}`, payload);
  return data;
};

export const deleteMovie = async (id) => {
  const { data } = await api.delete(`/movies/${id}`);
  return data;
};
