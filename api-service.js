import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sounza_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sounza_token');
      localStorage.removeItem('sounza_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Songs ────────────────────────────────────────────────────────────────────
export const songService = {
  getAll: (params) => api.get('/songs', { params }),
  getOne: (id) => api.get(`/songs/${id}`),
  upload: (formData) =>
    api.post('/songs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id) => api.delete(`/songs/${id}`),
  getStreamUrl: (id) => `${API_URL}/api/songs/${id}/stream`,
};

// ─── Playlists ────────────────────────────────────────────────────────────────
export const playlistService = {
  getAll: () => api.get('/playlists'),
  getOne: (id) => api.get(`/playlists/${id}`),
  create: (data) => api.post('/playlists', data),
  update: (id, data) => api.put(`/playlists/${id}`, data),
  delete: (id) => api.delete(`/playlists/${id}`),
  addSong: (playlistId, songId) =>
    api.post(`/playlists/${playlistId}/songs`, { songId }),
  removeSong: (playlistId, songId) =>
    api.delete(`/playlists/${playlistId}/songs/${songId}`),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const userService = {
  getLikedSongs: () => api.get('/users/liked'),
  toggleLike: (songId) => api.post(`/users/like/${songId}`),
  updateProfile: (data) => api.put('/users/profile', data),
};

export default api;
