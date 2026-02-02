// src/components/candidatures/CandidaturesAvecFiltres.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  Search, Filter, Download, Calendar, CheckCircle, Clock, XCircle,
  ChevronDown, X, FileText, User, Loader2
} from 'lucide-react';

const CandidaturesAvecFiltres = () => {
  const [candidatures, setCandidatures] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  
  const [filters, setFilters] = useState({
    q: '',
    statut: '',
    filiere: '',
    session: '',
    type_concours: '',
    date_debut: '',
    date_fin: '',
    ordering: '-created_at'
  });

  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    hasNext: false,
    hasPrevious: false
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchCandidatures();
  }, [filters, pagination.page]);

  const fetchInitialData = async () => {
    try {
      const [filieresRes, sessionsRes] = await Promise.all([
        api.get('/filieres/'),
        api.get('/sessions/')
      ]);
      setFilieres(filieresRes.data.results || filieresRes.data);
      setSessions(sessionsRes.data.results || sessionsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCandidatures = async () => {
    setLoading(true);
    try {
      // Construire les paramètres de requête
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      params.append('page', pagination.page);
      
      const response = await api.get(`/candidatures/?${params.toString()}`);
      
      setCandidatures(response.data.results || response.data);
      
      if (response.data.count) {
        setPagination(prev => ({
          ...prev,
          total: response.data.count,
          hasNext: !!response.data.next,
          hasPrevious: !!response.data.previous
        }));
      }
    } catch (error) {
      toast.error('Erreur lors du chargement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset à la page 1
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      statut: '',
      filiere: '',
      session: '',
      type_concours: '',
      date_debut: '',
      date_fin: '',
      ordering: '-created_at'
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await api.get(`/candidatures/exporter/?${params.toString()}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `candidatures_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Export réussi');
    } catch (error) {
      toast.error('Erreur lors de l\'export');
      console.error(error);
    } finally {
      setExporting(false);
    }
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

  const activeFiltersCount = Object.values(filters).filter(v => v && v !== '-created_at').length;

  return (
    <div className="space-y-6">
      {/* Barre de filtres */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 text-lg font-bold text-gray-900"
          >
            <Filter size={20} />
            <span>Filtres</span>
            {activeFiltersCount > 0 && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                {activeFiltersCount}
              </span>
            )}
            <ChevronDown
              size={20}
              className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}
            />
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={resetFilters}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
            >
              Réinitialiser
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {exporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
              <span>Exporter CSV</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recherche globale
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={filters.q}
                  onChange={(e) => handleFilterChange('q', e.target.value)}
                  placeholder="Code, nom, prénom, email, téléphone..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                value={filters.statut}
                onChange={(e) => handleFilterChange('statut', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="VALIDEE">Validée</option>
                <option value="REJETEE">Rejetée</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filière</label>
              <select
                value={filters.filiere}
                onChange={(e) => handleFilterChange('filiere', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Toutes</option>
                {filieres.map(f => (
                  <option key={f.id} value={f.id}>{f.nom}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Session</label>
              <select
                value={filters.session}
                onChange={(e) => handleFilterChange('session', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Toutes</option>
                {sessions.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.annee_display} - {s.annee_academique}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type concours</label>
              <select
                value={filters.type_concours}
                onChange={(e) => handleFilterChange('type_concours', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tous</option>
                <option value="1">Première Année</option>
                <option value="2">Deuxième Année</option>
                <option value="3">Troisième Année</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date début</label>
              <input
                type="date"
                value={filters.date_debut}
                onChange={(e) => handleFilterChange('date_debut', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date fin</label>
              <input
                type="date"
                value={filters.date_fin}
                onChange={(e) => handleFilterChange('date_fin', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Trier par</label>
              <select
                value={filters.ordering}
                onChange={(e) => handleFilterChange('ordering', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="-created_at">Plus récent</option>
                <option value="created_at">Plus ancien</option>
                <option value="nom">Nom A-Z</option>
                <option value="-nom">Nom Z-A</option>
                <option value="-date_validation">Date validation</option>
              </select>
            </div>
          </div>
        )}

        <div className="mt-4 text-sm text-gray-600">
          {pagination.total > 0 ? `${pagination.total} candidature(s) trouvée(s)` : 'Aucune candidature'}
        </div>
      </div>

      {/* Liste des candidatures */}
      {loading ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={48} />
          <p className="text-gray-600">Chargement...</p>
        </div>
      ) : candidatures.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <FileText className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 text-lg">Aucune candidature trouvée</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-6">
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
                  </div>
                  {getStatutBadge(candidature.statut)}
                </div>

                <div className="grid md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Filière</p>
                    <p className="font-semibold">{candidature.filiere_nom}</p>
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
                  <div>
                    <p className="text-gray-600">Contact</p>
                    <p className="font-semibold">{candidature.telephone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.total > 20 && (
            <div className="flex items-center justify-between mt-6 pt-6 border-t">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={!pagination.hasPrevious}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Précédent
              </button>
              <span className="text-sm text-gray-600">Page {pagination.page}</span>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={!pagination.hasNext}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CandidaturesAvecFiltres;