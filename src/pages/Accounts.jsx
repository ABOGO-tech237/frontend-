import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as accountsApi from '../api/accounts';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import AccountCard from '../components/AccountCard';

const Accounts = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAccountData, setNewAccountData] = useState({
    owner_id: '',
    account_type: 'CURRENT',
    daily_limit: 2000000,
    monthly_limit: 20000000
  });

  const isStaff = user?.role === 'ADMIN' || user?.role === 'BACK_OFFICE';
  const canOpenAccount = user?.role === 'CLIENT' && user?.kyc_status === 'VALIDATED';

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (user?.id && !isStaff) {
      setNewAccountData(prev => ({ ...prev, owner_id: user.id }));
    }
  }, [user, isStaff]);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await accountsApi.getAccounts();
      setAccounts(res.data || []);
    } catch (err) {
      console.error("Error fetching accounts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await accountsApi.createAccount({
        ...newAccountData,
        owner_id: user.id,
      });
      setShowCreateModal(false);
      setNewAccountData(prev => ({ ...prev, owner_id: user.id }));
      fetchAccounts();
      alert("Succès ! Votre nouveau compte est actif.");
    } catch (err) {
      alert("Erreur lors de la création du compte: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <div>
            <h1>{isStaff ? 'Gestion des Comptes' : 'Mes Comptes'}</h1>
            <p className="text-secondary">{isStaff ? 'Visualisez et gérez l\'état des comptes du système' : 'Gérez vos comptes bancaires et plafonds'}</p>
          </div>
          {user?.role === 'CLIENT' && user?.kyc_status !== 'VALIDATED' && (
            <p className="text-secondary">Validez votre identité (KYC) pour ouvrir un compte.</p>
          )}
          {canOpenAccount && (
            <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
              Ouvrir un compte
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-state">Chargement des comptes...</div>
        ) : (
          <div className="accounts-grid animate-fade-in">
            {accounts.map(acc => (
              <AccountCard key={acc.id} account={acc} onUpdate={fetchAccounts} role={user?.role} />
            ))}
            {accounts.length === 0 && (
              <div className="glass empty-state">
                <p>Aucun compte disponible.</p>
              </div>
            )}
          </div>
        )}

        {showCreateModal && (
          <div className="modal-overlay">
            <div className="glass modal-content animate-fade-in">
              <h2>Ouvrir un nouveau compte</h2>
              <form onSubmit={handleCreateAccount}>
                <div className="form-group">
                  <label>Propriétaire</label>
                  <input
                    type="text"
                    value={user?.full_name || user?.email || ''}
                    disabled
                  />
                  <small className="help-text">Le compte sera ouvert à votre nom.</small>
                </div>
                <div className="form-group">
                  <label>Type de compte</label>
                  <select 
                    value={newAccountData.account_type}
                    onChange={e => setNewAccountData({...newAccountData, account_type: e.target.value})}
                  >
                    <option value="CURRENT">Courant</option>
                    <option value="SAVINGS">Épargne</option>
                    <option value="BUSINESS">Professionnel</option>
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Plafond journalier</label>
                    <input 
                      type="number" 
                      value={newAccountData.daily_limit}
                      onChange={e => setNewAccountData({...newAccountData, daily_limit: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Plafond mensuel</label>
                    <input 
                      type="number" 
                      value={newAccountData.monthly_limit}
                      onChange={e => setNewAccountData({...newAccountData, monthly_limit: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>Annuler</button>
                  <button type="submit" className="btn-primary">Créer le compte</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Accounts;
