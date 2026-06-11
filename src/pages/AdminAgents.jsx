import React, { useEffect, useState } from 'react';
import { Plus, Power, Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const initialForm = {
  email: '',
  full_name: '',
  password: '',
  is_active: true,
};

const AdminAgents = () => {
  const { user } = useAuth();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAgents();
      setAgents(res.data || []);
    } catch (err) {
      console.error('Error fetching agents', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEdit = (agent) => {
    setEditingId(agent.id);
    setForm({
      email: agent.email,
      full_name: agent.full_name,
      password: '',
      is_active: agent.is_active,
    });
    setShowModal(true);
  };

  const submitForm = async (event) => {
    event.preventDefault();
    try {
      if (editingId) {
        await adminApi.updateAgent(editingId, {
          full_name: form.full_name,
          is_active: form.is_active,
        });
      } else {
        await adminApi.createAgent(form);
      }
      setShowModal(false);
      fetchAgents();
    } catch (err) {
      alert(`Erreur: ${err.response?.data?.message || err.message}`);
    }
  };

  const toggleStatus = async (agent) => {
    try {
      await adminApi.updateAgent(agent.id, { is_active: !agent.is_active });
      fetchAgents();
    } catch (err) {
      alert(`Erreur: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />

      <main className="main-content">
        <Header user={user} title="Gestion des agents" />

        <div className="page-header">
          <div>
            <h1>Agents back-office</h1>
            <p className="text-secondary">Création et activation des opérateurs de traitement</p>
          </div>
          <button className="btn-primary" onClick={openCreate}>
            <Plus size={16} />
            Nouvel agent
          </button>
        </div>

        <div className="glass history-card animate-fade-in">
          {loading ? (
            <div className="loading-state">Chargement des agents...</div>
          ) : (
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {agents.map(agent => (
                  <tr key={agent.id}>
                    <td className="bold">{agent.full_name}</td>
                    <td className="text-secondary">{agent.email}</td>
                    <td>
                      <span className={`status-dot ${agent.is_active ? 'status-success' : 'status-danger'}`}></span>
                      {agent.is_active ? 'Actif' : 'Inactif'}
                    </td>
                    <td className="text-secondary">{new Date(agent.created_at).toLocaleDateString('fr-FR')}</td>
                    <td style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                      <button className="btn-secondary small" onClick={() => openEdit(agent)}>
                        <Pencil size={14} />
                        Modifier
                      </button>
                      <button className="btn-secondary small" onClick={() => toggleStatus(agent)}>
                        <Power size={14} />
                        {agent.is_active ? 'Suspendre' : 'Réactiver'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay">
            <div className="glass modal-content animate-fade-in">
              <h2>{editingId ? 'Modifier un agent' : 'Créer un agent'}</h2>
              <form onSubmit={submitForm}>
                <div className="form-group">
                  <label>Nom complet</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={e => setForm({ ...form, full_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    disabled={!!editingId}
                    required
                  />
                </div>
                {!editingId && (
                  <div className="form-group">
                    <label>Mot de passe initial</label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                )}
                <label style={{ display: 'flex', gap: '.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={e => setForm({ ...form, is_active: e.target.checked })}
                  />
                  Compte actif
                </label>
                <div className="modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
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

export default AdminAgents;
