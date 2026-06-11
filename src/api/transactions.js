import client from './client';

export const getTransactions = async (params = {}) => {
  const response = await client.get('/transactions', { params });
  return response.data;
};

export const deposit = async (data) => {
  const response = await client.post('/transactions/deposit', data);
  return response.data;
};

export const withdraw = async (data) => {
  const response = await client.post('/transactions/withdraw', data);
  return response.data;
};

export const transfer = async (data) => {
  const response = await client.post('/transactions/transfer', data);
  return response.data;
};

export const externalTransfer = async (data) => {
  const response = await client.post('/transactions/external-transfer', data);
  return response.data;
};

