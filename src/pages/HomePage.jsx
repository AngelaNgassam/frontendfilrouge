import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, FileText, Menu, X, Calendar, Users, Award, Download, Loader2 } from 'lucide-react';

const HomePage = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeArrete, setActiveArrete] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = 'http://localhost:8000/api';

  const fetchArrete = async (annee) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/arretes/par-annee/${annee}/`);
      
      if (!response.ok) {
        throw new Error('Arrêté non trouvé');
      }
      
      const data = await response.json();
      setActiveArrete(data);
    } catch (error) {
      console.error('Erreur:', error);
      alert(`Impossible de charger l'arrêté pour l'année ${annee === '1' ? 'première' : 'troisième'}`);
    } finally {
      setLoading(false);
    }
  };

  const telechargerPDF = async () => {
    if (!activeArrete) return;
    
    const filename = `Arrete_${activeArrete.session_info.annee_display.replace(/ /g, '_')}.pdf`;
    
    try {
      // Option 1: Utiliser l'URL directe du média si disponible (plus fiable)
      if (activeArrete.fichier_pdf_url) {
        const response = await fetch(activeArrete.fichier_pdf_url);
        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          return;
        }
      }
      
      // Option 2: Endpoint API de téléchargement (redirige vers le média)
      const response = await fetch(`${API_URL}/arretes/${activeArrete.id}/telecharger/`);
      
      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      alert('Impossible de télécharger le PDF');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 px-4 text-center text-sm">
          ✨ Veuillez vous inscrire - Session 2025-2026 ouverte !
        </div>
        
        <nav className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-3 rounded-xl shadow-lg">
                <span className="text-2xl font-bold">S</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                SGEE
              </span>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium transition">
                Accueil
              </Link>
              <a href="#sites" className="text-gray-700 hover:text-blue-600 font-medium transition">Nos sites</a>
              <a href="#epreuves" className="text-gray-700 hover:text-blue-600 font-medium transition">Nos Anciennes épreuves</a>
              <a href="#faq" className="text-gray-700 hover:text-blue-600 font-medium transition">FAQ</a>
            </div>

            <div className="hidden md:flex items-center space-x-3">
              <Link 
                to="/register" 
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md hover:shadow-lg"
              >
                S'inscrire
              </Link>
              <Link 
                to="/login" 
                className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition shadow-md hover:shadow-lg"
              >
                Connexion
              </Link>
            </div>

            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {menuOpen && (
            <div className="md:hidden mt-4 py-4 border-t space-y-3">
              <Link to="/" className="block text-gray-700 hover:text-blue-600 font-medium">
                Accueil
              </Link>
              <a href="#sites" className="block text-gray-700 hover:text-blue-600 font-medium">Nos sites</a>
              <a href="#epreuves" className="block text-gray-700 hover:text-blue-600 font-medium">Nos Anciennes épreuves</a>
              <a href="#faq" className="block text-gray-700 hover:text-blue-600 font-medium">FAQ</a>
              <Link 
                to="/inscription"
                className="block w-full px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-center"
              >
                S'inscrire
              </Link>
              <Link 
                to="/login"
                className="block w-full px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-center"
              >
                Connexion
              </Link>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-block">
              <span className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                🎓 Inscription en ligne
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Bienvenue sur notre plateforme d'inscription de{' '}
              <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                SGEE
              </span>{' '}
              !
            </h1>

            <p className="text-lg text-gray-600 leading-relaxed">
              Inscrivez-vous facilement au concours d'entrée de l'Institut Universitaire de Technologie. 
              Consultez les arrêtés officiels et téléchargez les documents nécessaires en quelques clics.
            </p>

            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => fetchArrete('1')}
                disabled={loading}
                className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center space-x-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <ExternalLink size={20} />}
                <span className="font-semibold">Première année</span>
              </button>
              
              <button 
                onClick={() => fetchArrete('3')}
                disabled={loading}
                className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 flex items-center space-x-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <ExternalLink size={20} />}
                <span className="font-semibold">Troisième année</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">500+</div>
                <div className="text-sm text-gray-600">Candidats</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">8</div>
                <div className="text-sm text-gray-600">Filières</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">95%</div>
                <div className="text-sm text-gray-600">Réussite</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-yellow-400 rounded-3xl blur-3xl opacity-20"></div>
            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop"
                alt="Étudiants travaillant ensemble"
                className="w-full h-auto"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
                <p className="text-sm opacity-90">Rejoignez l'excellence académique</p>
                <p className="font-bold text-lg">IUT de Douala</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Arrêté */}
      {activeArrete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText size={28} />
                <div>
                  <h2 className="text-2xl font-bold">{activeArrete.titre}</h2>
                  <p className="text-sm opacity-90">
                    {activeArrete.session_info.annee_display} - {activeArrete.session_info.annee_academique}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setActiveArrete(null)}
                className="p-2 hover:bg-white/20 rounded-lg transition"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed">
                  {activeArrete.contenu}
                </pre>
              </div>
              
              <div className="mt-8 flex justify-end space-x-4">
                <button 
                  onClick={() => setActiveArrete(null)}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                >
                  Fermer
                </button>
                <button 
                  onClick={telechargerPDF}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition flex items-center space-x-2"
                >
                  <Download size={20} />
                  <span>Télécharger le PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Pourquoi choisir SGEE ?</h2>
            <p className="text-gray-600">Une plateforme moderne et sécurisée pour votre inscription</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-xl transition">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
                <Calendar className="text-white" size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Inscription rapide</h3>
              <p className="text-gray-600">Complétez votre dossier en quelques minutes seulement</p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-yellow-50 to-yellow-100 hover:shadow-xl transition">
              <div className="w-14 h-14 bg-yellow-500 rounded-xl flex items-center justify-center mb-4">
                <Award className="text-white" size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Suivi en temps réel</h3>
              <p className="text-gray-600">Suivez l'état de votre candidature à tout moment</p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-xl transition">
              <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
                <Users className="text-white" size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">Support dédié</h3>
              <p className="text-gray-600">Une équipe à votre écoute pour vous accompagner</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg font-semibold">© 2026 SGEE - NGASSAM Angela.</p>
          <p className="opacity-90">Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;