import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ClipboardList, Wallet, Activity, Clock3, ClipboardCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as accountsApi from '../api/accounts';
import * as transactionsApi from '../api/transactions';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const formatAmount = (value) => Number(value || 0).toLocaleString('fr-FR');

const AgentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [pendingTrans, setPendingTrans] = useState([]);
  const [pendingKycUsers, setPendingKycUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const accRes = await accountsApi.getAccounts();
      const transRes = await transactionsApi.getTransactions();
      const pendingRes = await adminApi.getPendingTransactions();
      const kycRes = await adminApi.getPendingKyc();
      setAccounts(accRes.data || []);
      setTransactions(transRes.data || []);
      setPendingTrans(pendingRes.data || []);
      setPendingKycUsers(kycRes.data || []);
    } catch (err) {
      console.error('Error fetching agent dashboard', err);
      const msg = err.response?.data?.message || err.message || 'Erreur réseau';
      setError(`Impossible de charger le tableau de bord : ${msg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, location.key]);

  const pendingAccounts = useMemo(() => accounts.filter(acc => acc.status === 'PENDING_KYC'), [accounts]);
  const pendingKycCount = pendingKycUsers.length || pendingAccounts.length;
  const frozenAccounts = useMemo(() => accounts.filter(acc => acc.status === 'FROZEN'), [accounts]);
  const completedTransactions = useMemo(() => transactions.filter(txn => txn.status === 'COMPLETED'), [transactions]);

  const trend = useMemo(() => {
    const buckets = new Map();
    transactions.slice().reverse().forEach(txn => {
      const day = new Date(txn.created_at).toLocaleDateString('fr-FR');
      const amount = Number(txn.amount || 0) + Number(txn.fee_amount || 0);
      buckets.set(day, (buckets.get(day) || 0) + amount);
    });
    return Array.from(buckets.entries()).slice(-7).map(([label, value]) => ({ label, value }));
  }, [transactions]);

  const maxTrend = Math.max(...trend.map(item => item.value), 1);

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />

      <main className="main-content">
        <Header user={user} title="Espace agent" />

        <div className="page-header">
          <div>
            <h1>Opérations back-office</h1>
            <p className="text-secondary">Suivi des comptes, des validations KYC et du flux de traitement</p>
          </div>
        </div>

        {error && (
          <div className="status-alert error" style={{ marginBottom: '1rem' }}>
            {error}
            <button type="button" className="btn-secondary small" style={{ marginLeft: '1rem' }} onClick={fetchData}>
              Réessayer
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading-state">Chargement des indicateurs agent...</div>
        ) : (
          <>
            <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <article className="glass" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p className="text-secondary">Dossiers KYC</p>
                    <h3>{pendingKycCount}</h3>
                  </div>
                  <div className="avatar"><ShieldCheck size={18} /></div>
                </div>
              </article>
              <article className="glass" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p className="text-secondary">Comptes gelés</p>
                    <h3>{frozenAccounts.length}</h3>
                  </div>
                  <div className="avatar"><Wallet size={18} /></div>
                </div>
              </article>
              <article
                className="glass"
                style={{ padding: '1rem', cursor: 'pointer' }}
                onClick={() => navigate('/agent/pending')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('/agent/pending')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p className="text-secondary">Retraits à valider</p>
                    <h3>{pendingTrans.length}</h3>
                  </div>
                  <div className="avatar"><ClipboardCheck size={18} /></div>
                </div>
              </article>
              <article className="glass" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p className="text-secondary">Transactions traitées</p>
                    <h3>{completedTransactions.length}</h3>
                  </div>
                  <div className="avatar"><ClipboardList size={18} /></div>
                </div>
              </article>
              <article className="glass" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <p className="text-secondary">Volume récent</p>
                    <h3>{formatAmount(completedTransactions.reduce((sum, txn) => sum + Number(txn.amount || 0) + Number(txn.fee_amount || 0), 0))}</h3>
                  </div>
                  <div className="avatar"><Activity size={18} /></div>
                </div>
              </article>
            </section>

            <div className="content-grid" style={{ marginTop: '1.25rem' }}>
              <section className="glass" style={{ padding: '1.25rem' }}>
                <h3 style={{ marginTop: 0 }}>Flux de traitement</h3>
                <div style={{ display: 'grid', gap: '.85rem' }}>
                  {trend.map(item => (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.35rem' }}>
                        <span>{item.label}</span>
                        <span className="text-secondary">{formatAmount(item.value)}</span>
                      </div>
                      <div style={{ height: '10px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)' }}>
                        <div style={{ width: `${Math.max((item.value / maxTrend) * 100, 4)}%`, height: '100%', borderRadius: '999px', background: 'linear-gradient(90deg, #38bdf8, #2563eb)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="glass" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0 }}>Dernières opérations</h3>
                  {pendingTrans.length > 0 && (
                    <button className="btn-primary small" onClick={() => navigate('/agent/pending')}>
                      Valider {pendingTrans.length} retrait(s)
                    </button>
                  )}
                </div>
                <div style={{ display: 'grid', gap: '.8rem' }}>
                  {transactions.slice(0, 6).map(txn => (
                    <article key={txn.id} style={{ padding: '.85rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                        <div>
                          <strong>{txn.type}</strong>
                          <div className="text-secondary">{txn.description || 'Sans libellé'}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="mono bold">{formatAmount(txn.amount)} XAF</div>
                          <div className="text-secondary small"><Clock3 size={12} style={{ verticalAlign: 'middle' }} /> {new Date(txn.created_at).toLocaleDateString('fr-FR')}</div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AgentDashboard;
