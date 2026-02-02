import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ArrowLeft, Plus, Edit2, Trash2, Save, X, Loader2, Calendar, Clock
} from 'lucide-react';

const GestionSessions = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    annee: '1',
    annee_academique: '',
    date_concours: '',
    date_ouverture_inscriptions: '',
    date_cloture_inscriptions: '',
    active: true
  });

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await api.get('/sessions/');
      setSessions(response.data.results || response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation des dates
    const ouverture = new Date(formData.date_ouverture_inscriptions);
    const cloture = new Date(formData.date_cloture_inscriptions);
    const concours = new Date(formData.date_concours);

    if (ouverture >= cloture) {
      toast.error('La date de clôture doit être après la date d\'ouverture');
      return;
    }

    if (cloture >= concours) {
      toast.error('La date du concours doit être après la date de clôture');
      return;
    }
    
    try {
      if (editingId) {
        await api.put(`/sessions/${editingId}/`, formData);
        toast.success('Session mise à jour');
      } else {
        await api.post('/sessions/', formData);
        toast.success('Session créée');
      }
      
      setShowModal(false);
      resetForm();
      fetchSessions();
    } catch (error) {
      const errorMsg = error.response?.data 
        ? Object.values(error.response.data).flat().join(', ')
        : 'Erreur lors de la sauvegarde';
      toast.error(errorMsg);
      console.error(error);
    }
  };

  const handleEdit = (session) => {
    setEditingId(session.id);
    setFormData({
      annee: session.annee,
      annee_academique: session.annee_academique,
      date_concours: session.date_concours,
      date_ouverture_inscriptions: session.date_ouverture_inscriptions,
      date_cloture_inscriptions: session.date_cloture_inscriptions,
      active: session.active
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette session ?')) return;
    
    try {
      await api.delete(`/sessions/${id}/`);
      toast.success('Session supprimée');
      fetchSessions();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      annee: '1',
      annee_academique: '',
      date_concours: '',
      date_ouverture_inscriptions: '',
      date_cloture_inscriptions: '',
      active: true
    });
    setEditingId(null);
  };

  const getJoursRestants = (dateConcours) => {
    const aujourd_hui = new Date();
    const concours = new Date(dateConcours);
    const diff = Math.ceil((concours - aujourd_hui) / (1000 * 60 * 60 * 24));
    
    if (diff < 0) return <span className="text-red-600">Passé</span>;
    if (diff === 0) return <span className="text-orange-600">Aujourd'hui</span>;
    return <span className="text-blue-600">{diff} jours</span>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft size={24} />
              </button>
              <h1 className="text-xl font-bold">Gestion des Sessions</h1>
            </div>
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={18} />
              <span>Nouvelle session</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session.id} className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{session.annee_display}</h3>
                  <p className="text-sm text-gray-600">{session.annee_academique}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  session.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {session.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start space-x-2">
                  <Calendar size={16} className="text-gray-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600">Date du concours</p>
                    <p className="font-semibold text-sm">
                      {new Date(session.date_concours).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <Clock size={16} className="text-gray-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600">Inscriptions</p>
                    <p className="text-sm">
                      {new Date(session.date_ouverture_inscriptions).toLocaleDateString('fr-FR')}
                      {' → '}
                      {new Date(session.date_cloture_inscriptions).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <Calendar size={16} className="text-gray-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600">Compte à rebours</p>
                    <p className="font-semibold text-sm">{getJoursRestants(session.date_concours)}</p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(session)}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                >
                  <Edit2 size={16} />
                  <span>Modifier</span>
                </button>
                <button
                  onClick={() => handleDelete(session.id)}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                >
                  <Trash2 size={16} />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingId ? 'Modifier la session' : 'Nouvelle session'}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Année <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.annee}
                    onChange={(e) => setFormData({ ...formData, annee: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1">Première Année</option>
                    <option value="2">Deuxième Année</option>
                    <option value="3">Troisième Année</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Année académique <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.annee_academique}
                    onChange={(e) => setFormData({ ...formData, annee_academique: e.target.value })}
                    required
                    placeholder="2024-2025"
                    pattern="\d{4}-\d{4}"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Format: 2024-2025</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date du concours <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.date_concours}
                  onChange={(e) => setFormData({ ...formData, date_concours: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date ouverture inscriptions <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date_ouverture_inscriptions}
                    onChange={(e) => setFormData({ ...formData, date_ouverture_inscriptions: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date clôture inscriptions <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date_cloture_inscriptions}
                    onChange={(e) => setFormData({ ...formData, date_cloture_inscriptions: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label className="ml-2 text-sm text-gray-700">Session active</label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Save size={18} />
                  <span>{editingId ? 'Mettre à jour' : 'Créer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionSessions;