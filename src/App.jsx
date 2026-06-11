import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ClientDashboard from './pages/ClientDashboard';
import AdminOverview from './pages/AdminOverview';
import AdminAgents from './pages/AdminAgents';
import AgentDashboard from './pages/AgentDashboard';
import Accounts from './pages/Accounts';
import Transfers from './pages/Transfers';
import History from './pages/History';
import Profile from './pages/Profile';
import AdminKYC from './pages/AdminKYC';
import AdminFees from './pages/AdminFees';
import AgentPendingTransactions from './pages/AgentPendingTransactions';

// Styles
import './index.css';
import './App.css';

const PrivateRoute = ({ children, requiredRole, staffOnly = false }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return <div className="loading-screen">Chargement du système de sécurité...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  if (staffOnly && user?.role !== 'BACK_OFFICE' && user?.role !== 'ADMIN') {
    return <Navigate to="/" />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    if (requiredRole === 'BACK_OFFICE' && user?.role === 'ADMIN') {
      return children;
    }
    return <Navigate to="/" />;
  }
  
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/dashboard" element={<PrivateRoute><ClientDashboard /></PrivateRoute>} />
      <Route path="/admin/overview" element={<PrivateRoute requiredRole="ADMIN"><AdminOverview /></PrivateRoute>} />
      <Route path="/admin/agents" element={<PrivateRoute requiredRole="ADMIN"><AdminAgents /></PrivateRoute>} />
      <Route path="/agent/dashboard" element={<PrivateRoute requiredRole="BACK_OFFICE"><AgentDashboard /></PrivateRoute>} />
      <Route path="/agent/kyc" element={<PrivateRoute staffOnly><AdminKYC /></PrivateRoute>} />
      <Route path="/agent/pending" element={<PrivateRoute staffOnly><AgentPendingTransactions /></PrivateRoute>} />
      <Route path="/admin/pending" element={<PrivateRoute staffOnly><AgentPendingTransactions /></PrivateRoute>} />
      <Route path="/accounts" element={<PrivateRoute><Accounts /></PrivateRoute>} />
      <Route path="/transfers" element={<PrivateRoute><Transfers /></PrivateRoute>} />
      <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      
      {/* Routes Staff */}
      <Route 
        path="/admin/kyc" 
        element={
          <PrivateRoute requiredRole="BACK_OFFICE">
            <AdminKYC />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/admin/fees" 
        element={
          <PrivateRoute requiredRole="ADMIN">
            <AdminFees />
          </PrivateRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
};

export default App;
