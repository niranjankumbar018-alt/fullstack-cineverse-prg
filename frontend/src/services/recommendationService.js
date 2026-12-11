import api from './api';

export const getRecommendations = async (params = {}) => {
  const { data } = await api.get('/recommendations', { params });
  return data;
};

export const getSimilarMovies = async (movieId) => {
  const { data } = await api.get(`/recommendations/${movieId}`);
  return data;
};
