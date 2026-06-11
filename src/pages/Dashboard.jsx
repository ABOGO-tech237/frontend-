import React from 'react';
import { useAuth } from '../context/AuthContext';
import ClientDashboard from './ClientDashboard';
import AdminOverview from './AdminOverview';
import AgentDashboard from './AgentDashboard';

const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role === 'ADMIN') {
    return <AdminOverview />;
  }

  if (user?.role === 'BACK_OFFICE') {
    return <AgentDashboard />;
  }

  return <ClientDashboard />;
};

export default Dashboard;
