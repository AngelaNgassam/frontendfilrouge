// src/App.jsx - VERSION COMPLÈTE AVEC TOUTES LES ROUTES

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages publiques
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Pages protégées
import InscriptionPage from './pages/InscriptionPage';
import DashboardPage from './pages/DashboardPage';
import EpreuvesPage from './pages/Epreuves';

// Pages administration
import GestionFilieres from './pages/admin/GestionFilieres';
import GestionSessions from './pages/admin/GestionSessions';
import GestionArretes from './pages/admin/GestionArretes';
import GestionUtilisateurs from './pages/admin/GestionUtilisateurs';

import Chatbot from './components/Chatbot';

// Composant pour protéger les routes
const ProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = !!localStorage.getItem('access_token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si des rôles spécifiques sont requis
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Routes protégées - Tous les utilisateurs authentifiés */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/inscription" 
              element={
                <ProtectedRoute>
                  <InscriptionPage />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/epreuves" 
              element={
                <ProtectedRoute>
                  <EpreuvesPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Routes administration - Admin et Responsable Académique uniquement */}
            <Route 
              path="/admin/filieres" 
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'RESP_ACAD']}>
                  <GestionFilieres />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/admin/sessions" 
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'RESP_ACAD']}>
                  <GestionSessions />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/admin/arretes" 
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'RESP_ACAD']}>
                  <GestionArretes />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/admin/utilisateurs" 
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <GestionUtilisateurs />
                </ProtectedRoute>
              } 
            />
            
            {/* Route par défaut */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <ToastContainer 
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
          <Chatbot />
        </div>
      </BrowserRouter>
    </AuthProvider>
    
  );
  
}

export default App;