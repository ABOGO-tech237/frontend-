import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as transactionsApi from '../api/transactions';
import * as accountsApi from '../api/accounts';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const History = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    account_id: '',
    type: '',
    status: '',
    min_amount: '',
    max_amount: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const accRes = await accountsApi.getAccounts();
      setAccounts(accRes.data || []);
      
      const transRes = await transactionsApi.getTransactions();
      setTransactions(transRes.data || []);
    } catch (err) {
      console.error("Error fetching history data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = async () => {
    try {
      setLoading(true);
      const params = {};
      Object.keys(filters).forEach(key => {
        if (filters[key]) params[key] = filters[key];
      });
      const res = await transactionsApi.getTransactions(params);
      setTransactions(res.data || []);
    } catch (err) {
      console.error("Error applying filters", err);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      account_id: '',
      type: '',
      status: '',
      min_amount: '',
      max_amount: ''
    });
    fetchInitialData();
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'COMPLETED': return 'status-success';
      case 'PENDING':
      case 'PENDING_AGENT': return 'status-warning';
      case 'REJECTED':
      case 'FAILED': return 'status-danger';
      default: return '';
    }
  };

  const statusLabel = (status) => {
    if (status === 'PENDING_AGENT') return 'En attente agent';
    if (status === 'REJECTED') return 'Rejetée';
    return status;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <h1>Historique des Opérations</h1>
          <p className="text-secondary">
            {user?.role === 'CLIENT' 
              ? 'Consultez et filtrez l\'ensemble de vos transactions' 
              : 'Consultez et filtrez l\'ensemble des transactions du système'}
          </p>
        </div>

        <div className="glass filters-bar">
          <div className="filter-group">
            <label>Compte</label>
            <select name="account_id" value={filters.account_id} onChange={handleFilterChange}>
              <option value="">Tous les comptes</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.rib}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Type</label>
            <select name="type" value={filters.type} onChange={handleFilterChange}>
              <option value="">Tous les types</option>
              <option value="DEPOSIT">Dépôt</option>
              <option value="WITHDRAWAL">Retrait</option>
              <option value="TRANSFER">Virement</option>
              <option value="EXTERNAL_TRANSFER">Virement externe</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Statut</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">Tous les statuts</option>
              <option value="COMPLETED">Terminé</option>
              <option value="PENDING_AGENT">En attente agent</option>
              <option value="REJECTED">Rejetée</option>
              <option value="FAILED">Échoué</option>
            </select>
          </div>
          <div className="filter-actions">
            <button className="btn-secondary" onClick={resetFilters}>Réinitialiser</button>
            <button className="btn-primary" onClick={applyFilters}>Filtrer</button>
          </div>
        </div>

        <div className="glass history-card animate-fade-in">
          {loading ? (
            <div className="loading-state">Mise à jour de l'historique...</div>
          ) : (
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Détails</th>
                  <th>Montant</th>
                  <th>Frais</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td className="text-secondary">{new Date(t.created_at).toLocaleDateString()}</td>
                    <td className="mono small">{t.reference || t.id.substring(0, 8)}</td>
                    <td><span className={`badge ${t.type.toLowerCase()}`}>{t.type}</span></td>
                    <td>{t.description || '-'}</td>
                    <td className="mono bold">{t.amount.toLocaleString()} XAF</td>
                    <td className="mono text-secondary small">{t.fee_amount?.toLocaleString()}</td>
                    <td><span className={`status-dot ${getStatusClass(t.status)}`}></span> {statusLabel(t.status)}</td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-secondary">Aucune transaction trouvée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
};

export default History;
