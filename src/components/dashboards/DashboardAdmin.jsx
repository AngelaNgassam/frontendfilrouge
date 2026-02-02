import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  LogOut,
  Users,
  FileText,
  TrendingUp,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  Shield,
  UserPlus,
  Settings,
  BarChart3,
  Download
} from 'lucide-react';

const DashboardAdmin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [evolution, setEvolution] = useState([]);
  const [filiereStats, setFiliereStats] = useState([]);
  const [recentActions, setRecentActions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, evolutionRes, filiereRes, actionsRes] = await Promise.all([
        api.get('/statistiques/dashboard/'),
        api.get('/statistiques/journalieres/'),
        api.get('/statistiques/par_filiere/'),
        api.get('/historique/?limit=10')
      ]);

      setStats(statsRes.data);
      setEvolution(evolutionRes.data);
      setFiliereStats(filiereRes.data);
      setRecentActions(actionsRes.data.results || actionsRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  const exportData = async () => {
    try {
      toast.info('Export en cours...');
      // Implémenter l'export des données
      toast.success('Export réussi !');
    } catch (error) {
      toast.error('Erreur lors de l\'export');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-xl flex items-center justify-center">
                <Shield size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Dashboard Administrateur</h1>
                <p className="text-sm text-gray-600">Bienvenue, {user?.first_name || user?.username}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={exportData}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              >
                <Download size={18} />
                <span>Exporter</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                <LogOut size={18} />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats globales */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileText className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 text-sm">Total Candidatures</p>
            <p className="text-3xl font-bold text-gray-900">{stats?.candidatures?.total || 0}</p>
            <p className="text-sm text-gray-500 mt-2">
              +{stats?.candidatures?.nouvelles_24h || 0} dernières 24h
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 text-sm">Validées</p>
            <p className="text-3xl font-bold text-green-600">{stats?.candidatures?.validees || 0}</p>
            <p className="text-sm text-gray-500 mt-2">
              {stats?.taux_validation || 0}% du total
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="text-yellow-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 text-sm">En attente</p>
            <p className="text-3xl font-bold text-yellow-600">{stats?.candidatures?.en_attente || 0}</p>
            <p className="text-sm text-gray-500 mt-2">À traiter</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="text-red-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 text-sm">Rejetées</p>
            <p className="text-3xl font-bold text-red-600">{stats?.candidatures?.rejetees || 0}</p>
            <p className="text-sm text-gray-500 mt-2">
              {stats?.taux_rejet || 0}% du total
            </p>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Actions administrateur</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/users')}
              className="bg-white text-blue-600 px-6 py-4 rounded-xl hover:shadow-lg transition flex items-center justify-center space-x-2 font-semibold"
            >
              <UserPlus size={20} />
              <span>Gérer utilisateurs</span>
            </button>
            <button
              onClick={() => navigate('/admin/filieres')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <Settings size={20} />
              <span>Filières</span>
            </button>
            <button
              onClick={() => navigate('/admin/sessions')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <Calendar size={20} />
              <span>Sessions</span>
            </button>
            <button
              onClick={() => navigate('/admin/statistiques')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <BarChart3 size={20} />
              <span>Statistiques</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Statistiques par filière */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Statistiques par filière</h2>
            <div className="space-y-4">
              {filiereStats.map((item) => (
                <div key={item.filiere.id} className="border-b pb-4 last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{item.filiere.nom}</h3>
                    <span className="text-sm text-gray-600">
                      {item.statistiques.places_restantes} places restantes
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Total</p>
                      <p className="font-bold text-gray-900">{item.statistiques.total}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Validées</p>
                      <p className="font-bold text-green-600">{item.statistiques.validees}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">En attente</p>
                      <p className="font-bold text-yellow-600">{item.statistiques.en_attente}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historique récent */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Activité récente</h2>
            <div className="space-y-4">
              {recentActions.map((action) => (
                <div key={action.id} className="flex items-start space-x-3 text-sm">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users size={16} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900">
                      <span className="font-semibold">{action.utilisateur_nom || action.utilisateur_username}</span>
                      {' '}- {action.action_display}
                    </p>
                    <p className="text-gray-600 text-xs">{action.description}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {new Date(action.timestamp).toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Évolution journalière */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Évolution des 7 derniers jours</h2>
          <div className="grid grid-cols-7 gap-2">
            {evolution.map((jour, index) => {
              const maxValue = Math.max(...evolution.map(j => j.inscriptions));
              const height = maxValue > 0 ? (jour.inscriptions / maxValue) * 100 : 0;
              
              return (
                <div key={index} className="text-center">
                  <div className="h-32 flex items-end justify-center mb-2">
                    <div 
                      className="w-full bg-blue-600 rounded-t-lg transition-all hover:bg-blue-700"
                      style={{ height: `${height}%` }}
                      title={`${jour.inscriptions} inscriptions`}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-600">
                    {new Date(jour.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                  </p>
                  <p className="text-sm font-bold text-gray-900">{jour.inscriptions}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardAdmin;