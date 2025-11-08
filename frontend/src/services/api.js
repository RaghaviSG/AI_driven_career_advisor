import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getSampleData = async () => {
  const response = await api.get('/sample-data');
  return response.data;
};

export const uploadData = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const analyzeData = async (data, datasetName) => {
  const response = await api.post('/analyze', {
    data,
    dataset_name: datasetName,
  });
  return response.data;
};

export const predict = async (params) => {
  const response = await api.post('/predict', params);
  return response.data;
};

export const getRecommendations = async (params) => {
  const response = await api.post('/recommendations', params);
  return response.data;
};

export const getHistory = async () => {
  const response = await api.get('/history');
  return response.data;
};

export const exportReport = async (analysisId) => {
  const response = await api.get(`/export-report/${analysisId}`);
  return response.data;
};

export default api;
