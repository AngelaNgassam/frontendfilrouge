import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  LogOut,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  Users,
  Settings,
  BookOpen,
  Plus
} from 'lucide-react';

const DashboardResponsableAcademique = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [filiereStats, setFiliereStats] = useState([]);
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, filiereRes, sessionsRes] = await Promise.all([
        api.get('/statistiques/dashboard/'),
        api.get('/statistiques/par_filiere/'),
        api.get('/sessions/')
      ]);

      setStats(statsRes.data);
      setFiliereStats(filiereRes.data);
      
      if (sessionsRes.data.results && sessionsRes.data.results.length > 0) {
        setCountdown(sessionsRes.data.results[0].jours_restants);
      }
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
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl flex items-center justify-center">
                <Users size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Dashboard Responsable Académique</h1>
                <p className="text-sm text-gray-600">Bienvenue, {user?.first_name || user?.username}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
            >
              <LogOut size={18} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Countdown */}
        {countdown !== null && countdown > 0 && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Compte à rebours</p>
                <h2 className="text-3xl font-bold">{countdown} jours</h2>
                <p className="text-sm opacity-90 mt-1">jusqu'au concours</p>
              </div>
              <Calendar size={48} className="opacity-50" />
            </div>
          </div>
        )}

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
              +{stats?.candidatures?.nouvelles_7j || 0} cette semaine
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
          <h2 className="text-2xl font-bold mb-4">Actions rapides</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/filieres')}
              className="bg-white text-blue-600 px-6 py-4 rounded-xl hover:shadow-lg transition flex items-center justify-center space-x-2 font-semibold"
            >
              <Plus size={20} />
              <span>Gérer filières</span>
            </button>
            <button
              onClick={() => navigate('/admin/sessions')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <Calendar size={20} />
              <span>Sessions</span>
            </button>
            <button
              onClick={() => navigate('/admin/arretes')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <FileText size={20} />
              <span>Arrêtés</span>
            </button>
            <button
              onClick={() => toast.info('Fonctionnalité à implémenter')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <BookOpen size={20} />
              <span>Épreuves</span>
            </button>
          </div>
        </div>

        {/* Statistiques par filière */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Statistiques par filière</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Filière</th>
                  <th className="text-center py-3 px-4">Total</th>
                  <th className="text-center py-3 px-4">Validées</th>
                  <th className="text-center py-3 px-4">En attente</th>
                  <th className="text-center py-3 px-4">Rejetées</th>
                  <th className="text-center py-3 px-4">Places restantes</th>
                </tr>
              </thead>
              <tbody>
                {filiereStats.map((item) => (
                  <tr key={item.filiere.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-gray-900">{item.filiere.nom}</p>
                        <p className="text-sm text-gray-600">{item.filiere.code}</p>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4 font-semibold">
                      {item.statistiques.total}
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                        {item.statistiques.validees}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                        {item.statistiques.en_attente}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                        {item.statistiques.rejetees}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4 font-bold text-blue-600">
                      {item.statistiques.places_restantes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardResponsableAcademique;