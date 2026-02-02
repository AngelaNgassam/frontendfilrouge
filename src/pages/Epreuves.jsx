import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import {
  BookOpen,
  Download,
  Search,
  Filter,
  FileText,
  Calendar,
  ArrowLeft,
  Loader2,
  AlertCircle
} from 'lucide-react';

const EpreuvesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [epreuves, setEpreuves] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [filteredEpreuves, setFilteredEpreuves] = useState([]);
  const [downloading, setDownloading] = useState({});
  
  const [filters, setFilters] = useState({
    filiere: '',
    annee: '',
    annee_academique: '',
    search: ''
  });

  const annees = [
    { value: '1', label: 'Première Année' },
    { value: '2', label: 'Deuxième Année' },
    { value: '3', label: 'Troisième Année' }
  ];

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [epreuvesRes, filieresRes] = await Promise.all([
        api.get('/epreuves/'),
        api.get('/filieres/')
      ]);

      const epreuvesData = epreuvesRes.data.results || epreuvesRes.data;
      const filieresData = filieresRes.data.results || filieresRes.data;

      setEpreuves(epreuvesData);
      setFilteredEpreuves(epreuvesData);
      setFilieres(filieresData);
    } catch (error) {
      toast.error('Erreur lors du chargement des épreuves');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    filterEpreuves();
  }, [filters, epreuves]);

  const filterEpreuves = () => {
    let filtered = [...epreuves];

    if (filters.filiere) {
      filtered = filtered.filter(e => e.filiere === parseInt(filters.filiere));
    }

    if (filters.annee) {
      filtered = filtered.filter(e => e.annee === filters.annee);
    }

    if (filters.annee_academique) {
      filtered = filtered.filter(e => e.annee_academique === filters.annee_academique);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(e => 
        e.matiere.toLowerCase().includes(searchLower) ||
        e.filiere_info?.nom.toLowerCase().includes(searchLower)
      );
    }

    setFilteredEpreuves(filtered);
  };

  const handleDownload = async (epreuve) => {
    setDownloading(prev => ({ ...prev, [epreuve.id]: true }));

    try {
      const response = await api.post(`/epreuves/${epreuve.id}/telecharger/`, {}, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${epreuve.matiere}_${epreuve.annee_academique}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Épreuve téléchargée avec succès');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
      console.error(error);
    } finally {
      setDownloading(prev => ({ ...prev, [epreuve.id]: false }));
    }
  };

  const resetFilters = () => {
    setFilters({
      filiere: '',
      annee: '',
      annee_academique: '',
      search: ''
    });
  };

  const getAnneesAcademiques = () => {
    const annees = [...new Set(epreuves.map(e => e.annee_academique))];
    return annees.sort().reverse();
  };

  const groupByFiliere = () => {
    const grouped = {};
    filteredEpreuves.forEach(epreuve => {
      const filiereNom = epreuve.filiere_info?.nom || 'Autre';
      if (!grouped[filiereNom]) {
        grouped[filiereNom] = [];
      }
      grouped[filiereNom].push(epreuve);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des épreuves...</p>
        </div>
      </div>
    );
  }

  const groupedEpreuves = groupByFiliere();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft size={24} />
              </button>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl flex items-center justify-center">
                <BookOpen size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Anciennes Épreuves</h1>
                <p className="text-sm text-gray-600">Consultez et téléchargez les épreuves passées</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Filtres */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center">
              <Filter size={20} className="mr-2" />
              Filtres
            </h2>
            <button
              onClick={resetFilters}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
            >
              Réinitialiser
            </button>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recherche
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Matière..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filière
              </label>
              <select
                value={filters.filiere}
                onChange={(e) => setFilters({ ...filters, filiere: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Toutes les filières</option>
                {filieres.map(filiere => (
                  <option key={filiere.id} value={filiere.id}>
                    {filiere.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Année
              </label>
              <select
                value={filters.annee}
                onChange={(e) => setFilters({ ...filters, annee: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Toutes les années</option>
                {annees.map(annee => (
                  <option key={annee.value} value={annee.value}>
                    {annee.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Année académique
              </label>
              <select
                value={filters.annee_academique}
                onChange={(e) => setFilters({ ...filters, annee_academique: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Toutes</option>
                {getAnneesAcademiques().map(annee => (
                  <option key={annee} value={annee}>
                    {annee}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            {filteredEpreuves.length} épreuve(s) trouvée(s)
          </div>
        </div>

        {/* Liste des épreuves */}
        {Object.keys(groupedEpreuves).length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 text-lg mb-2">Aucune épreuve trouvée</p>
            <p className="text-gray-500 text-sm">Essayez de modifier vos filtres</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedEpreuves).map(([filiereNom, epreuvesFiliere]) => (
              <div key={filiereNom} className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <FileText className="text-blue-600" size={20} />
                  </div>
                  {filiereNom}
                  <span className="ml-3 text-sm font-normal text-gray-500">
                    ({epreuvesFiliere.length} épreuve{epreuvesFiliere.length > 1 ? 's' : ''})
                  </span>
                </h2>

                <div className="grid md:grid-cols-2 gap-4">
                  {epreuvesFiliere.map((epreuve) => (
                    <div
                      key={epreuve.id}
                      className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-1">{epreuve.matiere}</h3>
                          <div className="flex items-center space-x-3 text-sm text-gray-600">
                            <span className="inline-flex items-center">
                              <Calendar size={14} className="mr-1" />
                              {epreuve.annee_academique}
                            </span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                              {epreuve.annee_display}
                            </span>
                          </div>
                        </div>
                      </div>

                      {epreuve.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {epreuve.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span>{epreuve.nombre_telechargements || 0} téléchargement(s)</span>
                      </div>

                      <button
                        onClick={() => handleDownload(epreuve)}
                        disabled={downloading[epreuve.id]}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        {downloading[epreuve.id] ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>Téléchargement...</span>
                          </>
                        ) : (
                          <>
                            <Download size={18} />
                            <span>Télécharger</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default EpreuvesPage;