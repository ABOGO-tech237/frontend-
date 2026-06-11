import client from './client';

export const login = async (email, password) => {
  const response = await client.post('/auth/login', { email, password });
  return response.data;
};

export const register = async (userData) => {
  const response = await client.post('/auth/register', userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await client.get('/users/me');
  return response.data;
};

export const refreshToken = async (refresh_token) => {
  const response = await client.post('/auth/refresh', { refresh_token });
  return response.data;
};

export const updateUser = async (userData) => {
  const response = await client.patch('/users/me', userData);
  return response.data;
};

export const uploadKyc = async (file, documentType) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('document_type', documentType);

  const response = await client.post('/users/kyc-upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
