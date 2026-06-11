import client from './client';

export const getOverview = async () => {
  const response = await client.get('/admin/overview');
  return response.data;
};

export const getAgents = async () => {
  const response = await client.get('/admin/agents');
  return response.data;
};

export const getClients = async () => {
  const response = await client.get('/admin/clients');
  return response.data;
};

export const createAgent = async (data) => {
  const response = await client.post('/admin/agents', data);
  return response.data;
};

export const updateAgent = async (id, data) => {
  const response = await client.patch(`/admin/agents/${id}`, data);
  return response.data;
};

export const getFeeTariffs = async () => {
  const response = await client.get('/admin/fee-tariffs');
  return response.data;
};

export const createFeeTariff = async (data) => {
  const response = await client.post('/admin/fee-tariffs', data);
  return response.data;
};

export const updateFeeTariff = async (id, data) => {
  const response = await client.patch(`/admin/fee-tariffs/${id}`, data);
  return response.data;
};

export const getPendingKyc = async () => {
  const response = await client.get('/admin/kyc/pending');
  return response.data;
};

export const validateKyc = async (userId) => {
  const response = await client.post(`/admin/kyc/${userId}/validate`);
  return response.data;
};

export const rejectKyc = async (userId) => {
  const response = await client.post(`/admin/kyc/${userId}/reject`);
  return response.data;
};
export const getPendingTransactions = async () => {
  const response = await client.get('/admin/transactions/pending');
  return response.data;
};

export const approveTransaction = async (id) => {
  const response = await client.post(`/admin/transactions/${id}/approve`);
  return response.data;
};

export const rejectTransaction = async (id) => {
  const response = await client.post(`/admin/transactions/${id}/reject`);
  return response.data;
};

export const applyInterests = async () => {
  const response = await client.post('/admin/interests/apply');
  return response.data;
};

