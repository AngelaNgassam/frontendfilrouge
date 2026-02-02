import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const authService = {
  // Connexion CANDIDAT (email + numéro de reçu)
  loginCandidat: async (email, numeroRecu) => {
    const response = await axios.post(`${API_URL}/auth/login-candidat/`, {
      email,
      numero_recu: numeroRecu,
    });
    
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return { success: true, user: response.data.user };
    }
    
    return { success: false, error: 'Identifiants incorrects' };
  },

  // Connexion STAFF (username + password) pour Admin/Responsables
  loginStaff: async (username, password) => {
    const response = await axios.post(`${API_URL}/auth/login/`, {
      username,
      password,
    });
    
    if (response.data.access) {
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      
      const userResponse = await axios.get(`${API_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${response.data.access}` },
      });
      
      localStorage.setItem('user', JSON.stringify(userResponse.data));
      return { success: true, user: userResponse.data };
    }
    
    return { success: false, error: 'Identifiants incorrects' };
  },

  // Inscription (Candidat avec numéro de reçu)
  register: async (userData) => {
    const response = await axios.post(`${API_URL}/users/register/`, userData);
    return response.data;
  },

  // Déconnexion
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  // Récupérer l'utilisateur actuel
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Vérifier si l'utilisateur est connecté
  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },
};

export default authService;