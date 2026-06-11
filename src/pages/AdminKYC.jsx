import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as adminApi from '../api/admin';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { CheckCircle2, XCircle, FileText, User } from 'lucide-react';

const AdminKYC = () => {
  const { user } = useAuth();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    fetchPendingKyc();
  }, []);

  const fetchPendingKyc = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getPendingKyc();
      setPendingUsers(res.data || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des KYC", err);
      setStatus({ type: 'error', message: 'Impossible de charger les dossiers KYC.' });
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (userId) => {
    try {
      await adminApi.validateKyc(userId);
      setStatus({ type: 'success', message: 'Utilisateur validé avec succès.' });
      fetchPendingKyc();
    } catch (err) {
      setStatus({ type: 'error', message: 'Erreur: ' + (err.response?.data?.message || err.message) });
    }
  };

  const handleReject = async (userId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir rejeter ces documents ?")) return;
    try {
      await adminApi.rejectKyc(userId);
      setStatus({ type: 'warning', message: 'Dossier rejeté. L\'utilisateur devra resoumettre ses documents.' });
      fetchPendingKyc();
    } catch (err) {
      setStatus({ type: 'error', message: 'Erreur: ' + (err.response?.data?.message || err.message) });
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <div>
            <h1>Validation des Dossiers Clients</h1>
            <p className="text-secondary">Vérifiez l'identité des nouveaux inscrits avant d'activer leurs comptes</p>
          </div>
        </div>

        {status.message && (
          <div className={`status-alert ${status.type} animate-fade-in`}>
            {status.message}
          </div>
        )}

        <div className="glass history-card animate-fade-in">
          {loading ? (
            <div className="loading-state">Analyse des dossiers en cours...</div>
          ) : (
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Date d'inscription</th>
                  <th>Type</th>
                  <th>ID Document</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar-small">
                          <User size={16} />
                        </div>
                        <span className="bold">{u.full_name}</span>
                      </div>
                    </td>
                    <td className="mono small">{u.email}</td>
                    <td className="text-secondary">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className="badge-secondary small">
                        {u.kyc_document_type === 'ID_CARD' ? 'CNI' : 'Passeport'}
                      </span>
                    </td>
                    <td>
                      {u.kyc_document_url ? (
                        <a 
                          href={u.kyc_document_url.startsWith('http') ? u.kyc_document_url : `http://localhost:8000${u.kyc_document_url}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link-primary flex items-center gap-1"
                        >
                          <FileText size={16} />
                          Voir la pièce
                        </a>
                      ) : (
                        <span className="text-danger italic">Non soumis</span>
                      )}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button 
                          className="btn-success small flex items-center gap-1" 
                          onClick={() => handleValidate(u.id)}
                          title="Approuver le document"
                        >
                          <CheckCircle2 size={16} />
                          Valider
                        </button>
                        <button 
                          className="btn-danger-outline small flex items-center gap-1" 
                          onClick={() => handleReject(u.id)}
                          title="Refuser le dossier"
                        >
                          <XCircle size={16} />
                          Rejeter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pendingUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-secondary">
                      <div className="flex flex-col items-center gap-2">
                        <CheckCircle2 size={48} className="text-success opacity-20" />
                        <p>Tous les dossiers ont été traités !</p>
                      </div>
                    </td>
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

export default AdminKYC;
