import api from './api';

export const getAdminStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const getAdminUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data;
};

export const getAdminReviews = async () => {
  const { data } = await api.get('/admin/reviews');
  return data;
};
