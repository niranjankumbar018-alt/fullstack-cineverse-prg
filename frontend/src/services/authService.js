import api from './api';

export const registerUser = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const getUserProfile = async () => {
  const { data } = await api.get('/auth/profile');
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};
