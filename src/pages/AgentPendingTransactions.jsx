import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, RefreshCw, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as accountsApi from '../api/accounts';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const formatAmount = (value) => Number(value || 0).toLocaleString('fr-FR');

const typeLabels = {
  WITHDRAWAL: 'Retrait',
  TRANSFER: 'Virement interne',
  EXTERNAL_TRANSFER: 'Virement externe',
  DEPOSIT: 'Dépôt',
};

const AgentPendingTransactions = () => {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const accountMap = Object.fromEntries(accounts.map((a) => [a.id, a]));

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [pendingRes, accRes] = await Promise.all([
        adminApi.getPendingTransactions(),
        accountsApi.getAccounts(),
      ]);
      setPending(pendingRes.data || []);
      setAccounts(accRes.data || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Impossible de charger les transactions en attente.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = async (id) => {
    setActionId(id);
    setFeedback({ type: '', message: '' });
    try {
      await adminApi.approveTransaction(id);
      setFeedback({ type: 'success', message: 'Transaction approuvée et exécutée.' });
      await fetchData();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Échec de la validation.',
      });
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Rejeter cette transaction ? Les fonds réservés seront libérés.')) return;
    setActionId(id);
    setFeedback({ type: '', message: '' });
    try {
      await adminApi.rejectTransaction(id);
      setFeedback({ type: 'success', message: 'Transaction rejetée.' });
      await fetchData();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Échec du rejet.',
      });
    } finally {
      setActionId(null);
    }
  };

  const rib = (accountId) => accountMap[accountId]?.rib || accountId?.substring(0, 8) + '…';

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />

      <main className="main-content">
        <Header user={user} title="Validation des retraits" />

        <div className="page-header">
          <div>
            <h1>Transactions en attente d&apos;agent</h1>
            <p className="text-secondary">
              Retraits et virements suspects (anti-fraude) à approuver ou rejeter
            </p>
          </div>
          <button className="btn-secondary" onClick={fetchData} disabled={loading}>
            <RefreshCw size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Actualiser
          </button>
        </div>

        {feedback.message && (
          <div className={`status-alert ${feedback.type}`} style={{ marginBottom: '1rem' }}>
            {feedback.message}
          </div>
        )}

        {loading ? (
          <div className="loading-state">Chargement des dossiers en attente…</div>
        ) : pending.length === 0 ? (
          <div className="glass empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
            <CheckCircle size={40} color="#10b981" style={{ marginBottom: '1rem' }} />
            <p>Aucune transaction en attente de validation.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {pending.map((txn) => (
              <article
                key={txn.id}
                className="glass"
                style={{
                  padding: '1.25rem',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  background: 'rgba(245, 158, 11, 0.06)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <AlertTriangle size={18} className="text-warning" />
                      <strong>{typeLabels[txn.type] || txn.type}</strong>
                      <span className="status-badge pending-agent">PENDING_AGENT</span>
                    </div>
                    <p className="text-secondary small" style={{ margin: '0.25rem 0' }}>
                      Compte source : <span className="mono">{rib(txn.source_account_id)}</span>
                    </p>
                    {txn.target_account_id && (
                      <p className="text-secondary small" style={{ margin: '0.25rem 0' }}>
                        Destinataire : <span className="mono">{rib(txn.target_account_id)}</span>
                      </p>
                    )}
                    {txn.description && (
                      <p className="text-secondary small" style={{ margin: '0.25rem 0' }}>
                        Motif : {txn.description}
                      </p>
                    )}
                    <p className="text-secondary small">
                      {new Date(txn.created_at).toLocaleString('fr-FR')}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div className="mono bold" style={{ fontSize: '1.25rem' }}>
                      {formatAmount(txn.amount)} XAF
                    </div>
                    <div className="text-secondary small">
                      Frais : {formatAmount(txn.fee_amount)} XAF
                    </div>
                    <div className="text-secondary small">
                      Total : {formatAmount(Number(txn.amount) + Number(txn.fee_amount))} XAF
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <button
                    className="btn-primary"
                    onClick={() => handleApprove(txn.id)}
                    disabled={actionId === txn.id}
                  >
                    <CheckCircle size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {actionId === txn.id ? 'Traitement…' : 'Approuver'}
                  </button>
                  <button
                    className="btn-danger-outline"
                    onClick={() => handleReject(txn.id)}
                    disabled={actionId === txn.id}
                  >
                    <XCircle size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    Rejeter
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AgentPendingTransactions;
