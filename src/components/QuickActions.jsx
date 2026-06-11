import React, { useState } from 'react';
import { Send, ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import * as transactionsApi from '../api/transactions';
import { getTransactionSuccessMessage } from '../utils/transactionStatus';
import { formatAmount } from '../utils/format';

const QuickActions = ({ onActionComplete, accounts }) => {
  const [showModal, setShowModal] = useState(null); // 'DEPOSIT', 'WITHDRAW', 'TRANSFER'
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [targetAccountId, setTargetAccountId] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Update selectedAccountId when accounts or showModal changes
  React.useEffect(() => {
    if (accounts?.length > 0 && !selectedAccountId) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts, showModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { 
        amount: parseFloat(amount), 
        description: desc 
      };

      let res;
      if (showModal === 'DEPOSIT') {
        res = await transactionsApi.deposit({ ...payload, account_id: selectedAccountId });
      } else if (showModal === 'WITHDRAW') {
        res = await transactionsApi.withdraw({ ...payload, account_id: selectedAccountId });
      } else if (showModal === 'TRANSFER') {
        res = await transactionsApi.transfer({
          ...payload,
          source_account_id: selectedAccountId,
          target_account_id: targetAccountId,
        });
      }
      alert(getTransactionSuccessMessage(res?.data));
      setShowModal(null);
      setAmount('');
      setDesc('');
      setTargetAccountId('');
      onActionComplete();
    } catch (err) {
      alert("Erreur: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass quick-actions">
      <h3>Actions Rapides</h3>
      <div className="actions-buttons">
        <button className="action-btn" onClick={() => setShowModal('TRANSFER')}>
          <Send size={20} color="var(--accent-color)" />
          <span>Virement</span>
        </button>
        <button className="action-btn" onClick={() => setShowModal('DEPOSIT')}>
          <ArrowDownLeft size={20} color="#10b981" />
          <span>Dépôt</span>
        </button>
        <button className="action-btn" onClick={() => setShowModal('WITHDRAW')}>
          <ArrowUpRight size={20} color="#ef4444" />
          <span>Retrait</span>
        </button>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="glass modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{showModal === 'DEPOSIT' ? 'Déposer des fonds' : showModal === 'WITHDRAW' ? 'Retirer des fonds' : 'Effectuer un virement'}</h3>
              <button className="close-btn" onClick={() => setShowModal(null)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
              <div className="input-group">
                <label>Compte concerné</label>
                <select 
                  value={selectedAccountId} 
                  onChange={(e) => setSelectedAccountId(e.target.value)}
                  required
                >
                  {accounts?.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.rib} ({formatAmount(acc.balance)} XAF) {acc.status !== 'ACTIVE' ? `[${acc.status}]` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Montant (XAF)</label>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required min="1" step="0.01" />
              </div>
              {showModal === 'TRANSFER' && (
                <div className="input-group">
                  <label>ID du compte destinataire</label>
                  <input
                    type="text"
                    value={targetAccountId}
                    onChange={(e) => setTargetAccountId(e.target.value)}
                    required
                    placeholder="UUID du compte bénéficiaire"
                  />
                </div>
              )}
              <div className="input-group">
                <label>Description</label>
                <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Motif..." />
              </div>
              <button type="submit" className="login-btn" disabled={loading || !selectedAccountId}>
                {loading ? 'Traitement...' : 'Confirmer'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickActions;
