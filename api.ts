import axios from 'axios';

export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function token() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('civic_token') || '';
}

export const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const t = token();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});
