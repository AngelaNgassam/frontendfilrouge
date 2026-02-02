import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardCandidat from '../components/dashboards/DashboardCandidat';
import DashboardAdmin from '../components/dashboards/DashboardAdmin';
import DashboardResponsableAcademique from '../components/dashboards/DashboardResponsableAcademique';
import DashboardResponsableFiliere from '../components/dashboards/DashboardResponsableFiliere';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  // Rediriger selon le rôle
  switch (user.role) {
    case 'ADMIN':
      return <DashboardAdmin />;
    case 'RESP_ACAD':
      return <DashboardResponsableAcademique />;
    case 'RESP_FIL':
      return <DashboardResponsableFiliere />;
    case 'CANDIDAT':
    default:
      return <DashboardCandidat />;
  }
};

export default DashboardPage;