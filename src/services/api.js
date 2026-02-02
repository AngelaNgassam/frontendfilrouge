import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Instance Axios avec configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer le refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Ne pas rediriger si c'est une requête vers une ressource publique (chatbot, page d'accueil)
    const requestUrl = originalRequest?.url || originalRequest?.baseURL || '';
    const isPublicRequest = requestUrl.includes('filieres') || requestUrl.includes('arretes');
    if (isPublicRequest) {
      return Promise.reject(error);
    }

    // Si erreur 401 et pas déjà tenté de refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          // Pas de refresh token = utilisateur non connecté, ne pas rediriger
          return Promise.reject(error);
        }
        const response = await axios.post(`${API_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        // Retry la requête originale avec le nouveau token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Si le refresh échoue, déconnecter et rediriger UNIQUEMENT si on était sur une route protégée
        const isOnProtectedRoute = !['/', '/login', '/register'].includes(window.location.pathname);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        if (isOnProtectedRoute) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;