import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import api from '../services/api';

const Chatbot = () => {
  const [filieres, setFilieres] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Bonjour ! Comment puis-je vous aider concernant le SGEE ?", isBot: true }
  ]);
  const [input, setInput] = useState('');

  // Charger les filières dynamiquement
  useEffect(() => {
    const loadFilieres = async () => {
      try {
        const response = await api.get('/filieres/');
        // On s'adapte à la structure DRF (results) ou liste simple
        const data = response.data.results || response.data;
        const noms = data.map(f => f.nom);
        setFilieres(noms);
      } catch (error) {
        console.error("Erreur chatbot filieres:", error);
      }
    };
    loadFilieres();
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMsg = input.toLowerCase();
    const newMessages = [...messages, { text: input, isBot: false }];
    setMessages(newMessages);
    setInput('');

    // On prépare la liste des filières pour la réponse
    const listeFilieres = filieres.length > 0 
      ? filieres.join(", ") 
      : "aucune filière n'est enregistrée pour le moment";

    let botReply = "Désolé, je ne comprends pas cette question. Vous pouvez demander des infos sur les filières, les inscriptions ou les documents.";

    // Dictionnaire de réponses mis à jour avec données dynamiques
    const responses = [
      {
        keywords: ["que fait", "application", "sgee", "c'est quoi"],
        reply: "Le SGEE (Système de Gestion des Examens) permet de gérer numériquement les inscriptions, les sessions d'examens et le suivi des candidats."
      },
      {
        keywords: ["combien", "liste", "nom", "quelles", "filière", "filières"],
        reply: `L'application gère actuellement ${filieres.length} filières : ${listeFilieres}.`
      },
      {
        keywords: ["inscription", "inscrire", "postuler"],
        reply: "Connectez-vous, allez sur votre Dashboard et cliquez sur 'Nouvelle Inscription'. Assurez-vous d'avoir vos documents numérisés."
      },
      {
        keywords: ["fiche", "enroulement", "répépissé", "télécharger", "imprimer"],
        reply: "Si votre candidature est validée, un bouton bleu 'Télécharger ma fiche d'enrôlement' apparaîtra dans votre espace personnel."
      },
      {
        keywords: ["admin", "responsable"],
        reply: "Les administrateurs gèrent les sessions et valident les dossiers. Les responsables de filière supervisent les listes de candidats."
      }
    ];

    // Recherche de la correspondance
    for (const item of responses) {
      if (item.keywords.some(key => userMsg.includes(key))) {
        botReply = item.reply;
        break; 
      }
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { text: botReply, isBot: true }]);
    }, 600);
  };

  return (
    <div className="chatbot-container" style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      {/* Bouton Flottant */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="hover:scale-110 transition-transform"
        style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
      >
        {isOpen ? <X size={30} className="mx-auto" /> : <MessageCircle size={30} className="mx-auto" />}
      </button>

      {/* Fenêtre de Chat */}
      {isOpen && (
        <div style={{ position: 'absolute', bottom: '80px', right: '0', width: '320px', height: '450px', backgroundColor: 'white', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #eee' }}>
          <div style={{ padding: '15px', backgroundColor: '#007bff', color: 'white', fontWeight: 'bold', textAlign: 'center' }}>
            Assistant SGEE
          </div>
          
          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#f9f9f9' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ 
                alignSelf: m.isBot ? 'flex-start' : 'flex-end', 
                backgroundColor: m.isBot ? '#e9ecef' : '#007bff', 
                color: m.isBot ? '#333' : 'white', 
                padding: '10px 14px', 
                borderRadius: m.isBot ? '18px 18px 18px 2px' : '18px 18px 2px 18px', 
                maxWidth: '85%', 
                fontSize: '13px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
              }}>
                {m.text}
              </div>
            ))}
          </div>

          <div style={{ padding: '12px', borderTop: '1px solid #eee', display: 'flex', alignItems: 'center', backgroundColor: 'white' }}>
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Posez votre question..." 
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', padding: '5px' }}
            />
            <button onClick={handleSend} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', display: 'flex' }}>
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;