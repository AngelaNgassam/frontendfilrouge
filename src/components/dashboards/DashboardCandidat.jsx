import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { 
  LogOut, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Download,
  User,
  Calendar,
  BookOpen
} from 'lucide-react';

const DashboardCandidat = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    fetchData();
    fetchCountdown();
  }, []);

  const fetchData = async () => {
    try {
      const [candidaturesRes] = await Promise.all([
        api.get('/candidatures/mes_candidatures/')
      ]);
      
      setCandidatures(candidaturesRes.data);
      
      // Calculer les stats localement
      const statsData = {
        total: candidaturesRes.data.length,
        validees: candidaturesRes.data.filter(c => c.statut === 'VALIDEE').length,
        en_attente: candidaturesRes.data.filter(c => c.statut === 'EN_ATTENTE').length,
        rejetees: candidaturesRes.data.filter(c => c.statut === 'REJETEE').length
      };
      setStats(statsData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCountdown = async () => {
    try {
      // Récupérer la session active
      const sessionsRes = await api.get('/sessions/');
      if (sessionsRes.data.results && sessionsRes.data.results.length > 0) {
        const session = sessionsRes.data.results[0];
        setCountdown(session.jours_restants);
      }
    } catch (error) {
      console.error('Erreur countdown:', error);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  const getStatutBadge = (statut) => {
    const badges = {
      EN_ATTENTE: {
        icon: <Clock size={16} />,
        color: 'bg-yellow-100 text-yellow-800',
        text: 'En attente'
      },
      VALIDEE: {
        icon: <CheckCircle size={16} />,
        color: 'bg-green-100 text-green-800',
        text: 'Validée'
      },
      REJETEE: {
        icon: <XCircle size={16} />,
        color: 'bg-red-100 text-red-800',
        text: 'Rejetée'
      }
    };

    const badge = badges[statut] || badges.EN_ATTENTE;

    return (
      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-semibold ${badge.color}`}>
        {badge.icon}
        <span>{badge.text}</span>
      </span>
    );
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
                <span className="text-xl font-bold">S</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Dashboard Candidat</h1>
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

        {/* Stats Cards */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Validées</p>
                  <p className="text-3xl font-bold text-green-600">{stats.validees}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="text-green-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">En attente</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.en_attente}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="text-yellow-600" size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Rejetées</p>
                  <p className="text-3xl font-bold text-red-600">{stats.rejetees}</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <XCircle className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions rapides */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Actions rapides</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/inscription')}
              className="bg-white text-blue-600 px-6 py-4 rounded-xl hover:shadow-lg transition flex items-center justify-center space-x-2 font-semibold"
            >
              <FileText size={20} />
              <span>Nouvelle candidature</span>
            </button>
            <button
              onClick={() => navigate('/epreuves')}
              className="bg-white/20 text-white px-6 py-4 rounded-xl hover:bg-white/30 transition flex items-center justify-center space-x-2 font-semibold"
            >
              <BookOpen size={20} />
              <span>Anciennes épreuves</span>
            </button>
          </div>
        </div>

        {/* Liste des candidatures */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Mes candidatures</h2>

          {candidatures.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 mb-4">Vous n'avez pas encore de candidature</p>
              <button
                onClick={() => navigate('/inscription')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Créer ma première candidature
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {candidatures.map((candidature) => (
                <div 
                  key={candidature.id}
                  className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{candidature.filiere_nom}</h3>
                      <p className="text-sm text-gray-600">Code: {candidature.code_candidat}</p>
                    </div>
                    {getStatutBadge(candidature.statut)}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <User size={16} />
                      <span>{candidature.nom} {candidature.prenom}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Calendar size={16} />
                      <span>Soumis le {new Date(candidature.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>

                  {candidature.statut === 'VALIDEE' && candidature.fiche_enrolement && (
                    <div className="mt-4 pt-4 border-t">
                      <a
                        href={candidature.fiche_enrolement}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        <Download size={16} />
                        <span>Télécharger ma fiche d'enrôlement</span>
                      </a>
                    </div>
                  )}

                  {candidature.statut === 'REJETEE' && candidature.raison_rejet && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-red-600">
                        <strong>Raison du rejet:</strong> {candidature.raison_rejet}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardCandidat;