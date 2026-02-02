import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ArrowLeft, Plus, Edit2, Trash2, Save, X, Loader2, FileText, Download, Upload, Eye
} from 'lucide-react';

const GestionArretes = () => {
  const navigate = useNavigate();
  const [arretes, setArretes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedArrete, setSelectedArrete] = useState(null);
  const [formData, setFormData] = useState({
    session: '',
    titre: '',
    contenu: '',
    fichier_pdf: null,
    actif: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [arretesRes, sessionsRes] = await Promise.all([
        api.get('/arretes/'),
        api.get('/sessions/')
      ]);
      setArretes(arretesRes.data.results || arretesRes.data);
      setSessions(sessionsRes.data.results || sessionsRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    submitData.append('session', formData.session);
    submitData.append('titre', formData.titre);
    submitData.append('contenu', formData.contenu);
    submitData.append('actif', formData.actif);
    
    if (formData.fichier_pdf) {
      submitData.append('fichier_pdf', formData.fichier_pdf);
    }
    
    try {
      if (editingId) {
        await api.put(`/arretes/${editingId}/`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Arrêté mis à jour');
      } else {
        await api.post('/arretes/', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Arrêté créé');
      }
      
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data 
        ? Object.values(error.response.data).flat().join(', ')
        : 'Erreur lors de la sauvegarde';
      toast.error(errorMsg);
      console.error(error);
    }
  };

  const handleEdit = (arrete) => {
    setEditingId(arrete.id);
    setFormData({
      session: arrete.session,
      titre: arrete.titre,
      contenu: arrete.contenu,
      fichier_pdf: null,
      actif: arrete.actif
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet arrêté ?')) return;
    
    try {
      await api.delete(`/arretes/${id}/`);
      toast.success('Arrêté supprimé');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
      console.error(error);
    }
  };

  const handleDownload = async (arrete) => {
    try {
      const response = await api.get(`/arretes/${arrete.id}/telecharger/`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Arrete_${arrete.session_info.annee_display.replace(' ', '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Arrêté téléchargé');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
      console.error(error);
    }
  };

  const handleView = (arrete) => {
    setSelectedArrete(arrete);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData({
      session: '',
      titre: '',
      contenu: '',
      fichier_pdf: null,
      actif: true
    });
    setEditingId(null);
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
              <h1 className="text-xl font-bold">Gestion des Arrêtés</h1>
            </div>
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={18} />
              <span>Nouvel arrêté</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-6">
          {arretes.map((arrete) => (
            <div key={arrete.id} className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{arrete.titre}</h3>
                  <p className="text-sm text-gray-600">
                    {arrete.session_info.annee_display} - {arrete.session_info.annee_academique}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  arrete.actif ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {arrete.actif ? 'Actif' : 'Inactif'}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 line-clamp-3">{arrete.contenu}</p>
              </div>

              <div className="text-xs text-gray-500 mb-4">
                <p>Publié par: {arrete.publie_par_nom || 'Système'}</p>
                <p>Le {new Date(arrete.date_publication).toLocaleDateString('fr-FR')}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleView(arrete)}
                  className="flex items-center justify-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
                >
                  <Eye size={16} />
                  <span>Voir</span>
                </button>
                {arrete.fichier_pdf && (
                  <button
                    onClick={() => handleDownload(arrete)}
                    className="flex items-center justify-center space-x-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 text-sm"
                  >
                    <Download size={16} />
                    <span>PDF</span>
                  </button>
                )}
                <button
                  onClick={() => handleEdit(arrete)}
                  className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm"
                >
                  <Edit2 size={16} />
                  <span>Modifier</span>
                </button>
                <button
                  onClick={() => handleDelete(arrete.id)}
                  className="flex items-center justify-center space-x-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 text-sm"
                >
                  <Trash2 size={16} />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Modal Création/Édition */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingId ? 'Modifier l\'arrêté' : 'Nouvel arrêté'}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.session}
                  onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionnez une session</option>
                  {sessions.map(session => (
                    <option key={session.id} value={session.id}>
                      {session.annee_display} - {session.annee_academique}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Titre <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.titre}
                  onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Arrêté portant ouverture du concours..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contenu <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.contenu}
                  onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
                  required
                  rows={10}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Saisissez le contenu complet de l'arrêté..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fichier PDF
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 cursor-pointer transition">
                    <Upload size={20} className="text-gray-400" />
                    <span className="text-sm text-gray-600">
                      {formData.fichier_pdf ? formData.fichier_pdf.name : 'Choisir un fichier PDF'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setFormData({ ...formData, fichier_pdf: e.target.files[0] })}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">Fichier PDF optionnel (max 10MB)</p>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.actif}
                  onChange={(e) => setFormData({ ...formData, actif: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label className="ml-2 text-sm text-gray-700">Arrêté actif</label>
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

      {/* Modal Visualisation */}
      {showViewModal && selectedArrete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">{selectedArrete.titre}</h2>
                <p className="text-sm text-gray-600">
                  {selectedArrete.session_info.annee_display} - {selectedArrete.session_info.annee_academique}
                </p>
              </div>
              <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed">
                {selectedArrete.contenu}
              </pre>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Fermer
              </button>
              {selectedArrete.fichier_pdf && (
                <button
                  onClick={() => handleDownload(selectedArrete)}
                  className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Download size={20} />
                  <span>Télécharger PDF</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionArretes;