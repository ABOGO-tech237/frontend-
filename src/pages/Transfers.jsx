import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as accountsApi from '../api/accounts';
import * as transactionsApi from '../api/transactions';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getTransactionSuccessMessage } from '../utils/transactionStatus';

const Transfers = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('transfer'); // transfer, deposit, withdraw
  const [status, setStatus] = useState({ type: '', message: '' });

  const [formData, setFormData] = useState({
    source_account_id: '',
    destination_account_id: '',
    target_iban: '',
    destination_rib: '',
    amount: '',
    description: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await accountsApi.getAccounts();
      const allAccounts = res.data || [];
      setAccounts(allAccounts);
      // Select the first active account by default, or just the first account if none are active
      const defaultAccount = allAccounts.find(a => a.status === 'ACTIVE') || allAccounts[0];
      if (defaultAccount) {
        setFormData(prev => ({ ...prev, source_account_id: defaultAccount.id }));
      }
    } catch (err) {
      console.error("Error fetching accounts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Traitement de la transaction...' });
    
    try {
      let res;
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        setStatus({ type: 'error', message: 'Veuillez saisir un montant valide supérieur à 0.' });
        return;
      }
      
      if (activeTab === 'transfer') {
        res = await transactionsApi.transfer({
          source_account_id: formData.source_account_id,
          target_account_id: formData.destination_account_id, // Note: backend uses target_account_id
          amount,
          description: formData.description
        });
      } else if (activeTab === 'deposit') {
        res = await transactionsApi.deposit({
          account_id: formData.source_account_id,
          amount,
          description: formData.description
        });
      } else if (activeTab === 'withdraw') {
        res = await transactionsApi.withdraw({
          account_id: formData.source_account_id,
          amount,
          description: formData.description
        });
      } else if (activeTab === 'external') {
        res = await transactionsApi.externalTransfer({
          source_account_id: formData.source_account_id,
          target_iban: formData.target_iban,
          amount,
          description: formData.description
        });
      }


      const txn = res?.data;
      const msgType = txn?.status === 'PENDING_AGENT' ? 'warning' : 'success';
      setStatus({ type: msgType, message: getTransactionSuccessMessage(txn) });
      setFormData({ ...formData, amount: '', description: '', destination_account_id: '', target_iban: '' });
      fetchAccounts();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setStatus({ type: 'error', message: `Échec: ${errorMsg}` });
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <h1>Opérations Financières</h1>
          <p className="text-secondary">Effectuez des virements et gérez vos fonds en toute sécurité</p>
        </div>

        <div className="transfer-container animate-fade-in">
          <div className="glass tabs-header">
            <button 
              className={activeTab === 'transfer' ? 'tab active' : 'tab'} 
              onClick={() => setActiveTab('transfer')}
            >
              Virement
            </button>
            <button 
              className={activeTab === 'deposit' ? 'tab active' : 'tab'} 
              onClick={() => setActiveTab('deposit')}
            >
              Dépôt
            </button>
            <button 
              className={activeTab === 'withdraw' ? 'tab active' : 'tab'} 
              onClick={() => setActiveTab('withdraw')}
            >
              Retrait
            </button>
            <button 
              className={activeTab === 'external' ? 'tab active' : 'tab'} 
              onClick={() => setActiveTab('external')}
            >
              Externe (IBAN)
            </button>
          </div>


          <div className="glass transfer-form-card">
            {status.message && (
              <div className={`status-alert ${status.type}`}>
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Compte {activeTab === 'deposit' ? 'à créditer' : 'source'}</label>
                <select 
                  value={formData.source_account_id}
                  onChange={e => setFormData({...formData, source_account_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionnez un compte</option>
                  {accounts.map(acc => {
                    const daily = acc.temporary_limit != null
                      ? Math.min(Number(acc.daily_limit), Number(acc.temporary_limit))
                      : Number(acc.daily_limit);
                    return (
                      <option key={acc.id} value={acc.id}>
                        {acc.rib} — {acc.balance.toLocaleString()} XAF
                        {acc.status !== 'ACTIVE' ? ` (${acc.status})` : ''}
                        {` — plafond jour ${daily.toLocaleString('fr-FR')}`}
                      </option>
                    );
                  })}
                </select>
              </div>

              {activeTab === 'transfer' && (
                <div className="form-group">
                  <label>Compte destinataire (ID)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 550e8400-e29b-..."
                    value={formData.destination_account_id}
                    onChange={e => setFormData({...formData, destination_account_id: e.target.value})}
                    required
                  />
                  <small className="help-text">Entrez l'identifiant unique du compte bénéficiaire interne.</small>
                </div>
              )}

              {activeTab === 'external' && (
                <div className="form-group">
                  <label>IBAN destinataire</label>
                  <input 
                    type="text" 
                    placeholder="FR76 1234 5678 ..."
                    value={formData.target_iban}
                    onChange={e => setFormData({...formData, target_iban: e.target.value})}
                    required
                  />
                  <small className="help-text">Virement vers une autre banque (simulé).</small>
                </div>
              )}


              <div className="form-group">
                <label>Montant (XAF)</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  className="amount-input"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Motif (Optionnel)</label>
                <input 
                  type="text" 
                  placeholder="Ex: Loyer, Cadeau..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <button type="submit" className="btn-primary btn-large" disabled={status.type === 'loading'}>
                {status.type === 'loading' ? 'Validation...' : 'Confirmer l\'opération'}
              </button>
            </form>
          </div>

          <div className="glass info-card">
            <h3>Informations de sécurité</h3>
            <ul>
              <li>Les virements sont instantanés et irréversibles.</li>
              <li>Des frais de service peuvent s'appliquer selon la grille tarifaire.</li>
              <li>Plafond journalier de retrait/virement : jusqu&apos;à 2&nbsp;000&nbsp;000 XAF par compte (modifiable par l&apos;agent).</li>
              <li>Les montants élevés ou suspects peuvent nécessiter une validation agent.</li>
              <li>Une notification vous sera envoyée après validation.</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Transfers;
