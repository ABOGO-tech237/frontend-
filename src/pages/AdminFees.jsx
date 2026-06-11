import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const AdminFees = () => {
  const { user } = useAuth();
  const [tariffs, setTariffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTariff, setNewTariff] = useState({
    operation_type: 'TRANSFER',
    fixed_fee: 0,
    percentage_fee: 0,
    is_active: true
  });

  useEffect(() => {
    fetchTariffs();
  }, []);

  const fetchTariffs = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getFeeTariffs();
      setTariffs(res.data || []);
    } catch (err) {
      console.error("Error fetching tariffs", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTariff = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createFeeTariff(newTariff);
      setShowAddModal(false);
      fetchTariffs();
    } catch (err) {
      alert("Erreur: " + (err.response?.data?.message || err.message));
    }
  };

  const toggleStatus = async (tariff) => {
    try {
      await adminApi.updateFeeTariff(tariff.id, { is_active: !tariff.is_active });
      fetchTariffs();
    } catch (err) {
      console.error("Error updating tariff", err);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <div>
            <h1>Grille Tarifaire</h1>
            <p className="text-secondary">Configurez les frais appliqués aux transactions</p>
          </div>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            Ajouter un tarif
          </button>
        </div>

        <div className="glass history-card animate-fade-in">
          {loading ? (
            <div className="loading-state">Changement de la grille...</div>
          ) : (
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Type d'opération</th>
                  <th>Frais Fixes (XAF)</th>
                  <th>Pourcentage (%)</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tariffs.map(t => (
                  <tr key={t.id}>
                    <td className="bold">{t.operation_type}</td>
                    <td className="mono">{t.fixed_fee.toLocaleString()}</td>
                    <td className="mono">{t.percentage_fee}%</td>
                    <td>
                      <span className={`status-dot ${t.is_active ? 'status-success' : 'status-danger'}`}></span>
                      {t.is_active ? 'Actif' : 'Inactif'}
                    </td>
                    <td>
                      <button className="btn-secondary small" onClick={() => toggleStatus(t)}>
                        {t.is_active ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {showAddModal && (
          <div className="modal-overlay">
            <div className="glass modal-content animate-fade-in">
              <h2>Nouveau Tarif</h2>
              <form onSubmit={handleAddTariff}>
                <div className="form-group">
                  <label>Type d'opération</label>
                  <select 
                    value={newTariff.operation_type}
                    onChange={e => setNewTariff({...newTariff, operation_type: e.target.value})}
                  >
                    <option value="DEPOSIT">Dépôt</option>
                    <option value="WITHDRAWAL">Retrait</option>
                    <option value="TRANSFER">Virement</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Frais Fixes (XAF)</label>
                  <input 
                    type="number" 
                    value={newTariff.fixed_fee}
                    onChange={e => setNewTariff({...newTariff, fixed_fee: parseFloat(e.target.value)})}
                  />
                </div>
                <div className="form-group">
                  <label>Pourcentage (%)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={newTariff.percentage_fee}
                    onChange={e => setNewTariff({...newTariff, percentage_fee: parseFloat(e.target.value)})}
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Annuler</button>
                  <button type="submit" className="btn-primary">Enregistrer</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminFees;
