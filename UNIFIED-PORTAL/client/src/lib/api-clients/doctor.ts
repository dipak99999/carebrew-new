import axios from 'axios';

const DOCTOR_API = import.meta.env.VITE_DOCTOR_API_URL || 'http://localhost:3002/api/v1';

const doctorClient = axios.create({ baseURL: DOCTOR_API, timeout: 30000 });

doctorClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('unified_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default doctorClient;
