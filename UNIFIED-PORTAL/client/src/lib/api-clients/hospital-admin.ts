import axios from 'axios';

const HOSPITAL_API = import.meta.env.VITE_HOSPITAL_ADMIN_API_URL || 'http://localhost:3010/api/v1';

const hospitalAdminClient = axios.create({ baseURL: HOSPITAL_API, timeout: 30000 });

hospitalAdminClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('unified_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default hospitalAdminClient;
