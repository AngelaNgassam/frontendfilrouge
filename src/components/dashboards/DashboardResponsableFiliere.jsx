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
  Settings,
  User
} from 'lucide-react';

const DashboardResponsableFiliere = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [candidatures, setCandidatures] = useState([]);
  const [stats, setStats] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [selectedCandidature, setSelectedCandidature] = useState(null);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationData, setValidationData] = useState({
    action: 'VALIDER',
    raison_rejet: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [candidaturesRes, sessionsRes] = await Promise.all([
        api.get('/candidatures/'),
        api.get('/sessions/')
      ]);

      setCandidatures(candidaturesRes.data.results || candidaturesRes.data);
      
      const data = candidaturesRes.data.results || candidaturesRes.data;
      const statsData = {
        total: data.length,
        validees: data.filter(c => c.statut === 'VALIDEE').length,
        en_attente: data.filter(c => c.statut === 'EN_ATTENTE').length,
        rejetees: data.filter(c => c.statut === 'REJETEE').length
      };
      setStats(statsData);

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

  const handleValidation = async () => {
    if (!selectedCandidature) return;

    if (validationData.action === 'REJETER' && !validationData.raison_rejet) {
      toast.error('Veuillez indiquer la raison du rejet');
      return;
    }

    try {
      await api.post(`/candidatures/${selectedCandidature.id}/valider/`, validationData);
      toast.success(
        validationData.action === 'VALIDER' 
          ? 'Candidature validée avec succès' 
          : 'Candidature rejetée'
      );
      setShowValidationModal(false);
      setSelectedCandidature(null);
      setValidationData({ action: 'VALIDER', raison_rejet: '' });
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la validation');
      console.error(error);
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
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 text-white rounded-xl flex items-center justify-center">
                <Settings size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Dashboard Responsable de Filière</h1>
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
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl shadow-lg p-6 mb-8 text-white">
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

        {/* Stats */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="text-blue-600" size={24} />
                </div>
              </div>
              <p className="text-gray-600 text-sm">Total</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="text-green-600" size={24} />
                </div>
              </div>
              <p className="text-gray-600 text-sm">Validées</p>
              <p className="text-3xl font-bold text-green-600">{stats.validees}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="text-yellow-600" size={24} />
                </div>
              </div>
              <p className="text-gray-600 text-sm">En attente</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.en_attente}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <XCircle className="text-red-600" size={24} />
                </div>
              </div>
              <p className="text-gray-600 text-sm">Rejetées</p>
              <p className="text-3xl font-bold text-red-600">{stats.rejetees}</p>
            </div>
          </div>
        )}

        {/* Liste des candidatures */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Candidatures de ma filière</h2>
          
          <div className="space-y-4">
            {candidatures.map((candidature) => (
              <div 
                key={candidature.id}
                className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {candidature.nom} {candidature.prenom}
                    </h3>
                    <p className="text-sm text-gray-600">Code: {candidature.code_candidat}</p>
                    <p className="text-sm text-gray-600">Email: {candidature.email}</p>
                  </div>
                  {getStatutBadge(candidature.statut)}
                </div>

                <div className="grid md:grid-cols-3 gap-4 text-sm mb-4">
                  <div>
                    <p className="text-gray-600">CNI</p>
                    <p className="font-semibold">{candidature.numero_cni}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Type concours</p>
                    <p className="font-semibold">{candidature.type_concours_display}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Date soumission</p>
                    <p className="font-semibold">
                      {new Date(candidature.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                {candidature.statut === 'EN_ATTENTE' && (
                  <div className="flex space-x-3 pt-4 border-t">
                    <button
                      onClick={() => {
                        setSelectedCandidature(candidature);
                        setValidationData({ action: 'VALIDER', raison_rejet: '' });
                        setShowValidationModal(true);
                      }}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center space-x-2"
                    >
                      <CheckCircle size={18} />
                      <span>Valider</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCandidature(candidature);
                        setValidationData({ action: 'REJETER', raison_rejet: '' });
                        setShowValidationModal(true);
                      }}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center space-x-2"
                    >
                      <XCircle size={18} />
                      <span>Rejeter</span>
                    </button>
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
        </div>
      </main>

      {/* Modal de validation */}
      {showValidationModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              {validationData.action === 'VALIDER' ? 'Valider la candidature' : 'Rejeter la candidature'}
            </h2>
            
            {validationData.action === 'REJETER' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Raison du rejet <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={validationData.raison_rejet}
                  onChange={(e) => setValidationData({ ...validationData, raison_rejet: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Indiquez la raison du rejet..."
                />
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowValidationModal(false);
                  setSelectedCandidature(null);
                  setValidationData({ action: 'VALIDER', raison_rejet: '' });
                }}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleValidation}
                className={`flex-1 px-4 py-3 text-white rounded-lg transition ${
                  validationData.action === 'VALIDER'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardResponsableFiliere;