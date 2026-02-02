import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FileText, Upload, Loader2, CheckCircle, User, GraduationCap, Users } from 'lucide-react';

const InscriptionPage = () => {
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    session: '',
    filiere: '',
    numero_recu: '',
    nom: '',
    prenom: '',
    date_naissance: '',
    lieu_naissance: '',
    sexe: 'M',
    nationalite: 'Camerounaise',
    numero_cni: '',
    adresse: '',
    email: '',
    telephone: '',
    type_concours: '1',
    etablissement_origine: '',
    serie_bac: '',
    annee_obtention: new Date().getFullYear(),
    nom_parent: '',
    telephone_parent: '',
    profession_parent: '',
  });

  const [files, setFiles] = useState({
    cni_scan: null,
    diplome_scan: null,
    releve_notes: null,
    releve_notes_niveau2: null,
  });

  useEffect(() => {
    fetchData();
    loadUserData();
  }, []);

  const fetchData = async () => {
    try {
      const [sessionsRes, filieresRes] = await Promise.all([
        api.get('/sessions/'),
        api.get('/filieres/')
      ]);
      setSessions(sessionsRes.data.results || sessionsRes.data);
      setFilieres(filieresRes.data.results || filieresRes.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error(error);
    }
  };

  const loadUserData = async () => {
    try {
      // Charger les infos du user connecté
      const response = await api.get('/users/me/');
      const userData = response.data;
      setCurrentUser(userData);

      // Pré-remplir les champs avec les données existantes
      setFormData(prev => ({
        ...prev,
        nom: userData.last_name || '',
        prenom: userData.first_name || '',
        email: userData.email || '',
        telephone: userData.phone || '',
        numero_recu: userData.numero_recu || ''
      }));
    } catch (error) {
      console.error('Erreur lors du chargement des données utilisateur:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    
    // Validation de la taille (max 5MB)
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error('Le fichier ne doit pas dépasser 5 MB');
      return;
    }

    setFiles({
      ...files,
      [e.target.name]: file
    });
  };

  const validateForm = () => {
    // Validation des champs obligatoires
    const requiredFields = [
      'session', 'filiere', 'numero_recu', 'nom', 'prenom', 
      'date_naissance', 'lieu_naissance', 'numero_cni', 'adresse',
      'email', 'telephone', 'type_concours', 'etablissement_origine',
      'annee_obtention', 'nom_parent', 'telephone_parent'
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        toast.error(`Le champ ${field} est obligatoire`);
        return false;
      }
    }

    // Validation des fichiers
    if (!files.cni_scan || !files.diplome_scan || !files.releve_notes) {
      toast.error('Tous les documents obligatoires doivent être fournis');
      return false;
    }

    // Validation du format du numéro de reçu
    const recuPattern = /^REC\d{5}$/;
    if (!recuPattern.test(formData.numero_recu)) {
      toast.error('Format du numéro de reçu invalide (ex: REC00001)');
      return false;
    }

    // Validation email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email)) {
      toast.error('Format d\'email invalide');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const submitData = new FormData();
    
    // Ajouter tous les champs du formulaire
    Object.keys(formData).forEach(key => {
      if (formData[key]) {
        submitData.append(key, formData[key]);
      }
    });

    // Ajouter les fichiers
    Object.keys(files).forEach(key => {
      if (files[key]) {
        submitData.append(key, files[key]);
      }
    });

    try {
      const response = await api.post('/candidatures/', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Candidature soumise avec succès !');
      navigate('/dashboard');
    } catch (error) {
      console.error('Erreur complète:', error.response?.data);
      
      if (error.response?.data) {
        // Afficher toutes les erreurs de validation
        const errors = error.response.data;
        Object.keys(errors).forEach(key => {
          const messages = Array.isArray(errors[key]) ? errors[key] : [errors[key]];
          messages.forEach(msg => {
            toast.error(`${key}: ${msg}`);
          });
        });
      } else {
        toast.error('Erreur lors de la soumission');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <FileText className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Formulaire de candidature</h1>
              <p className="text-gray-600">Complétez votre dossier de candidature</p>
            </div>
          </div>
        </div>

        {/* Info utilisateur */}
        {currentUser && (
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded">
            <div className="flex items-start">
              <User className="text-blue-500 mt-1 mr-3" size={20} />
              <div>
                <p className="font-semibold text-blue-900">
                  Connecté en tant que : {currentUser.username}
                </p>
                <p className="text-sm text-blue-700">
                  Numéro de reçu : {currentUser.numero_recu}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Informations du concours */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">1</span>
              Informations du concours
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session <span className="text-red-500">*</span>
                </label>
                <select
                  name="session"
                  value={formData.session}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  Filière <span className="text-red-500">*</span>
                </label>
                <select
                  name="filiere"
                  value={formData.filiere}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionnez une filière</option>
                  {filieres.map(filiere => (
                    <option key={filiere.id} value={filiere.id}>
                      {filiere.nom} ({filiere.places_restantes} places)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro de reçu <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="numero_recu"
                  value={formData.numero_recu}
                  onChange={handleChange}
                  required
                  pattern="REC\d{5}"
                  placeholder="REC00001"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  readOnly
                />
                <p className="text-xs text-gray-500 mt-1">Format: REC00001 (Pré-rempli depuis votre compte)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de concours <span className="text-red-500">*</span>
                </label>
                <select
                  name="type_concours"
                  value={formData.type_concours}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="1">Première Année</option>
                  <option value="2">Deuxième Année</option>
                  <option value="3">Troisième Année</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Informations personnelles */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">2</span>
              Informations personnelles
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prénom <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de naissance <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="date_naissance"
                  value={formData.date_naissance}
                  onChange={handleChange}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lieu de naissance <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="lieu_naissance"
                  value={formData.lieu_naissance}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sexe <span className="text-red-500">*</span>
                </label>
                <select
                  name="sexe"
                  value={formData.sexe}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro CNI <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="numero_cni"
                  value={formData.numero_cni}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="adresse"
                  value={formData.adresse}
                  onChange={handleChange}
                  required
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Informations académiques */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">3</span>
              Informations académiques
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Établissement d'origine <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="etablissement_origine"
                  value={formData.etablissement_origine}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Série BAC
                </label>
                <input
                  type="text"
                  name="serie_bac"
                  value={formData.serie_bac}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: C, D, A"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Année d'obtention <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="annee_obtention"
                  value={formData.annee_obtention}
                  onChange={handleChange}
                  required
                  min="1990"
                  max={new Date().getFullYear()}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Informations parents */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">4</span>
              Informations parent/tuteur
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom complet <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nom_parent"
                  value={formData.nom_parent}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Téléphone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="telephone_parent"
                  value={formData.telephone_parent}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profession
                </label>
                <input
                  type="text"
                  name="profession_parent"
                  value={formData.profession_parent}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Documents */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">5</span>
              Documents requis
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scan CNI <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  name="cni_scan"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                {files.cni_scan && (
                  <p className="text-sm text-green-600 mt-1">✓ {files.cni_scan.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scan Diplôme <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  name="diplome_scan"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                {files.diplome_scan && (
                  <p className="text-sm text-green-600 mt-1">✓ {files.diplome_scan.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Relevé de notes <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  name="releve_notes"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                {files.releve_notes && (
                  <p className="text-sm text-green-600 mt-1">✓ {files.releve_notes.name}</p>
                )}
              </div>

              {formData.type_concours !== '1' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Relevé de notes niveau 2 (Optionnel pour 2e/3e année)
                  </label>
                  <input
                    type="file"
                    name="releve_notes_niveau2"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  />
                  {files.releve_notes_niveau2 && (
                    <p className="text-sm text-green-600 mt-1">✓ {files.releve_notes_niveau2.name}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Envoi en cours...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  <span>Soumettre ma candidature</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InscriptionPage;