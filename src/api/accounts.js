import client from './client';

export const getAccounts = async () => {
  const response = await client.get('/accounts');
  return response.data;
};

export const getAccountById = async (id) => {
  const response = await client.get(`/accounts/${id}`);
  return response.data;
};

export const updateAccountProfile = async (id, data) => {
  const response = await client.patch(`/accounts/${id}/profile`, data);
  return response.data;
};

export const updateAccountLimits = async (id, data) => {
  const response = await client.patch(`/accounts/${id}/limits`, data);
  return response.data;
};

export const freezeAccount = async (id) => {
  const response = await client.post(`/accounts/${id}/freeze`);
  return response.data;
};

export const unfreezeAccount = async (id) => {
  const response = await client.post(`/accounts/${id}/unfreeze`);
  return response.data;
};

export const createAccount = async (data) => {
  const response = await client.post('/accounts', data);
  return response.data;
};

export const closeAccount = async (id) => {
  const response = await client.post(`/accounts/${id}/close`);
  return response.data;
};
