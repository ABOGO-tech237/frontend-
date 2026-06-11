import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as accountsApi from '../api/accounts';
import * as transactionsApi from '../api/transactions';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import AccountCard from '../components/AccountCard';
import TransactionList from '../components/TransactionList';
import QuickActions from '../components/QuickActions';

const ClientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const accRes = await accountsApi.getAccounts();
      setAccounts(Array.isArray(accRes.data) ? accRes.data : []);

      const transRes = await transactionsApi.getTransactions();
      setTransactions(Array.isArray(transRes.data) ? transRes.data : []);
    } catch (err) {
      console.error('Error fetching client dashboard data', err);
      const msg = err.response?.data?.message || err.message || 'Erreur réseau';
      setError(`Impossible de charger l'accueil : ${msg}. Vérifiez que l'API tourne sur le port 8000.`);
      setAccounts([]);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, location.key]);

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />

      <main className="main-content">
        <Header user={user} title="Mon espace" />

        {error && (
          <div className="status-alert error" style={{ marginBottom: '1rem' }}>
            {error}
            <button type="button" className="btn-secondary small" style={{ marginLeft: '1rem' }} onClick={fetchData}>
              Réessayer
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">Initialisation des données sécurisées...</div>
        ) : (
          <>
            <section className="stats-grid">
              {accounts.map(acc => (
                <AccountCard key={acc.id} account={acc} onUpdate={fetchData} role={user?.role} />
              ))}
              {accounts.length === 0 && (
                <div className="glass empty-card">
                  <p>Aucun compte actif trouvé.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => navigate('/accounts')}
                  >
                    Ouvrir mon premier compte
                  </button>
                </div>
              )}
            </section>

            <div className="content-grid">
              <QuickActions onActionComplete={fetchData} accounts={accounts} />
              <TransactionList transactions={transactions} />
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default ClientDashboard;
