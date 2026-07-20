import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL_KEY = 'base_url';
const DEFAULT_URL = 'http://localhost:3000';

export async function getBaseUrl() {
  const url = await AsyncStorage.getItem(BASE_URL_KEY);
  return url || DEFAULT_URL;
}
export async function setBaseUrl(url) {
  await AsyncStorage.setItem(BASE_URL_KEY, url.trim().replace(/\/$/, ''));
}

async function client(method, path, data = null, isFormData = false) {
  const base = await getBaseUrl();
  const url = `${base}/api${path}`;
  const headers = isFormData
    ? { 'Content-Type': 'multipart/form-data' }
    : { 'Content-Type': 'application/json' };
  const res = await axios({ method, url, data, headers, timeout: 10000 });
  return res.data;
}

export const api = {
  getAll:       ()         => client('GET',    '/products'),
  getExpiring:  (days=90)  => client('GET',    `/products/expiring?days=${days}`),
  getOne:       (id)       => client('GET',    `/products/${id}`),
  add:          (data)     => client('POST',   '/products', data),
  update:       (id, data) => client('PUT',    `/products/${id}`, data),
  remove:       (id)       => client('DELETE', `/products/${id}`),
  upload: async (file) => {
    const form = new FormData();
    form.append('file', { uri: file.uri, name: file.name, type: file.mimeType || 'application/octet-stream' });
    return client('POST', '/products/upload', form, true);
  },
  testConnection: async () => {
    const base = await getBaseUrl();
    const res = await axios.get(`${base}/health`, { timeout: 5000 });
    return res.data;
  },
};

export function daysLeft(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(dateStr) - today) / 86400000);
}

export function statusInfo(days) {
  if (days < 0)   return { label: 'Expired',  color: '#888888' };
  if (days <= 7)  return { label: 'Critical', color: '#922b21' };
  if (days <= 30) return { label: 'Soon',     color: '#c0392b' };
  if (days <= 90) return { label: 'Watch',    color: '#e67e22' };
  return               { label: 'Safe',      color: '#1e8449' };
}

export function today() {
  return new Date().toISOString().split('T')[0];
}
