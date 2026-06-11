import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Users, Wallet, BadgeCheck, RefreshCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const formatAmount = (value) => Number(value || 0).toLocaleString('fr-FR');

const MetricCard = ({ icon, label, value, hint }) => (
  <article className="glass" style={{ padding: '1.1rem', minHeight: '120px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <p className="text-secondary" style={{ marginBottom: '.35rem' }}>{label}</p>
        <h3 style={{ fontSize: '1.8rem', margin: 0 }}>{value}</h3>
      </div>
      <div className="avatar" style={{ width: '46px', height: '46px' }}>{icon}</div>
    </div>
    <p className="text-secondary" style={{ marginTop: '.75rem', marginBottom: 0 }}>{hint}</p>
  </article>
);

const BarSeries = ({ title, items, valueKey, color }) => {
  const maxValue = Math.max(...items.map(item => Number(item[valueKey] || 0)), 1);

  return (
    <section className="glass" style={{ padding: '1.25rem' }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>{title}</h3>
      <div style={{ display: 'grid', gap: '.9rem' }}>
        {items.map(item => {
          const width = Math.max((Number(item[valueKey] || 0) / maxValue) * 100, 4);
          return (
            <div key={item.type || item.date}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.35rem' }}>
                <span>{item.label || item.type || item.date}</span>
                <span className="text-secondary">{formatAmount(item[valueKey])}</span>
              </div>
              <div style={{ height: '10px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)' }}>
                <div style={{ width: `${width}%`, height: '100%', borderRadius: '999px', background: color }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const AdminOverview = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getOverview();
      setOverview(res.data || null);
    } catch (err) {
      console.error('Error fetching admin overview', err);
    } finally {
      setLoading(false);
    }
  };

  const dailyItems = useMemo(() => (overview?.daily_activity || []).map(item => ({
    ...item,
    label: item.date,
    value: Number(item.deposits || 0) + Number(item.withdrawals || 0) + Number(item.transfers || 0),
  })), [overview]);

  const typeItems = useMemo(() => (overview?.type_breakdown || []).map(item => ({
    ...item,
    label: item.type,
    value: item.amount,
  })), [overview]);

  const handleApplyInterests = async () => {
    if (!window.confirm("Appliquer les intérêts mensuels sur tous les comptes actifs ?")) return;
    setLoading(true);
    try {
      const res = await adminApi.applyInterests();
      alert(`Succès ! Comptes traités : ${res.data.accounts_processed}, Total versé : ${res.data.total_interests} XAF`);
      fetchOverview();
    } catch (err) {
      alert("Erreur lors du calcul des intérêts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />

      <main className="main-content">
        <Header user={user} title="Pilotage admin" />


        <div className="page-header">
          <div>
            <h1>Vue d'ensemble</h1>
            <p className="text-secondary">Contrôle des volumes, des comptes et des agents back-office</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-secondary" onClick={handleApplyInterests} disabled={loading}>
              <RefreshCcw size={16} />
              Calculer Intérêts
            </button>
            <button className="btn-secondary" onClick={fetchOverview} disabled={loading}>
              <RefreshCcw size={16} />
              Actualiser
            </button>
          </div>
        </div>


        {loading ? (
          <div className="loading-state">Chargement des indicateurs admin...</div>
        ) : (
          <>
            <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <MetricCard icon={<Wallet size={20} />} label="Liquidité Totale" value={`${formatAmount(overview?.total_bank_balance)} XAF`} hint="Somme de tous les dépôts" />
              <MetricCard icon={<Users size={20} />} label="Clients & Agents" value={`${overview?.total_accounts ?? 0}`} hint={`Agents : ${overview?.total_agents ?? 0} | KYC : ${overview?.pending_kyc_accounts ?? 0}`} />
              <MetricCard icon={<BadgeCheck size={20} />} label="Comptes" value={overview?.active_accounts ?? 0} hint={`Gelés : ${overview?.frozen_accounts ?? 0} | Clos : ${overview?.closed_accounts ?? 0}`} />
              <MetricCard icon={<BarChart3 size={20} />} label="Volumes (14j)" value={formatAmount(overview?.transaction_volume)} hint={`${overview?.total_transactions ?? 0} opérations récentes`} />
            </section>

            <div className="content-grid" style={{ marginTop: '1.25rem' }}>
              <BarSeries title="Évolution des volumes" items={dailyItems} valueKey="value" color="linear-gradient(90deg, #10b981, #06b6d4)" />
              <BarSeries title="Répartition par type" items={typeItems} valueKey="value" color="linear-gradient(90deg, #f59e0b, #ef4444)" />
            </div>

            <section className="glass" style={{ marginTop: '1.25rem', padding: '1.25rem' }}>
              <h3 style={{ marginTop: 0 }}>Transactions récentes</h3>
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Frais</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.recent_transactions || []).map(txn => (
                    <tr key={txn.id}>
                      <td className="text-secondary">{new Date(txn.created_at).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <span className={`badge ${txn.type.toLowerCase()}`}>{txn.type}</span>
                      </td>
                      <td className="mono bold">{formatAmount(txn.amount)} XAF</td>
                      <td className="mono text-secondary">{formatAmount(txn.fee_amount)} XAF</td>
                      <td>
                        <span className={`status-dot ${txn.status === 'COMPLETED' ? 'status-success' : 'status-warning'}`}></span>
                        {txn.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminOverview;
