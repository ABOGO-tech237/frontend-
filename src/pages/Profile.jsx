import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import * as authApi from '../api/auth';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

const Profile = () => {
  const { user, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [formData, setFormData] = useState({
    full_name: '',
    notification_email: true,
    notification_sms: false,
    kyc_document_url: '',
    kyc_document_type: 'ID_CARD'
  });

  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        notification_email: user.notification_email ?? true,
        notification_sms: user.notification_sms ?? false,
        kyc_document_url: user.kyc_document_url || '',
        kyc_document_type: user.kyc_document_type || 'ID_CARD'
      });
    }
  }, [user]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await authApi.uploadKyc(file, formData.kyc_document_type);
      setFormData({ ...formData, kyc_document_url: res.data.kyc_document_url, kyc_document_type: res.data.kyc_document_type });
      setStatus({ type: 'success', message: 'Pièce d\'identité téléversée avec succès. N\'oubliez pas d\'enregistrer les modifications du profil.' });
      // In a real app we might want to refresh the user context here
    } catch (err) {
      setStatus({ type: 'error', message: 'Erreur lors du téléchargement: ' + (err.response?.data?.message || err.message) });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await authApi.updateUser(formData);
      setStatus({ type: 'success', message: 'Profil mis à jour avec succès.' });
      // Refresh context or page
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      setStatus({ type: 'error', message: 'Erreur: ' + (err.response?.data?.message || err.message) });
    } finally {
      setLoading(false);
    }
  };

  const getFullImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    // Base API URL should be used here, but for now we assume same host
    return url; 
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role={user?.role} />
      
      <main className="main-content">
        <Header user={user} />
        
        <div className="page-header">
          <h1>Mon Profil</h1>
          <p className="text-secondary">Gérez vos informations personnelles et préférences de sécurité</p>
        </div>

        <div className="profile-container animate-fade-in">
          <div className="glass profile-card">
            <div className="profile-header-info">
              <div className="avatar">{user?.full_name?.charAt(0) || 'U'}</div>
              <div>
                <h2>{user?.full_name}</h2>
                <p className="text-secondary">{user?.email}</p>
                <span className={`role-badge ${user?.role?.toLowerCase()}`}>{user?.role}</span>
              </div>
            </div>

            {status.message && (
              <div className={`status-alert ${status.type}`}>
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label>Nom complet</label>
                <input 
                  type="text" 
                  value={formData.full_name}
                  onChange={e => setFormData({...formData, full_name: e.target.value})}
                  required
                />
              </div>

              <div className="settings-section">
                <h3>Notifications</h3>
                <div className="checkbox-group">
                  <label className="checkbox-container">
                    <input 
                      type="checkbox" 
                      checked={formData.notification_email}
                      onChange={e => setFormData({...formData, notification_email: e.target.checked})}
                    />
                    <span className="checkmark"></span>
                    Recevoir les alertes de débit par e-mail
                  </label>
                </div>
                <div className="checkbox-group">
                  <label className="checkbox-container">
                    <input 
                      type="checkbox" 
                      checked={formData.notification_sms}
                      onChange={e => setFormData({...formData, notification_sms: e.target.checked})}
                    />
                    <span className="checkmark"></span>
                    Recevoir les alertes de connexion par SMS
                  </label>
                </div>
              </div>

              {user?.role === 'CLIENT' && (
                <div className="settings-section">
                  <h3>Conformité (KYC)</h3>
                  <div className="kyc-status-container">
                    {(user?.kyc_document_url || formData.kyc_document_url) ? (
                      <div className="kyc-status submitted">
                        <div className="kyc-icon">📄</div>
                        <div className="kyc-details">
                          <p className="bold">Pièce d'identité fournie</p>
                          <p className="text-secondary tiny mb-2">Ref: {formData.kyc_document_url}</p>
                          <span className="badge status-pending">Validation en cours</span>
                          {formData.kyc_document_url && (
                             <div className="mt-2 preview-box">
                               <img 
                                 src={getFullImageUrl(formData.kyc_document_url)} 
                                 alt="KYC Preview" 
                                 className="kyc-preview-img"
                                 onError={(e) => e.target.style.display = 'none'}
                               />
                             </div>
                          )}
                        </div>
                        <label className="btn-link text-primary small pointer">
                          Changer
                          <input type="file" onChange={handleFileChange} hidden accept="image/*,.pdf" />
                        </label>
                      </div>
                    ) : (
                      <div className="kyc-status empty">
                        <div className="kyc-icon">📁</div>
                        <div className="kyc-details">
                          <p className="bold">Aucun document soumis</p>
                          <p className="text-secondary small">Veuillez téléverser une copie de votre CNI ou Passeport pour activer vos comptes.</p>
                          
                          <div className="form-group mt-3">
                            <label className="tiny gray">Type de document</label>
                            <select 
                              value={formData.kyc_document_type}
                              onChange={e => setFormData({...formData, kyc_document_type: e.target.value})}
                              className="small-select"
                            >
                              <option value="ID_CARD">Carte Nationale d'Identité (CNI)</option>
                              <option value="PASSPORT">Passeport</option>
                            </select>
                          </div>

                          <label className={`btn-primary small mt-2 pointer ${uploadLoading ? 'disabled' : ''}`}>
                            {uploadLoading ? 'Téléchargement...' : 'Choisir un fichier'}
                            <input type="file" onChange={handleFileChange} hidden accept="image/*,.pdf" disabled={uploadLoading} />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary" disabled={loading || uploadLoading}>
                {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </form>
          </div>

          <div className="glass security-card">
            <h3>Sécurité du compte</h3>
            <div className="security-item">
              <div>
                <p className="bold">Mot de passe</p>
                <p className="text-secondary small">Dernière modification il y a 3 mois</p>
              </div>
              <button className="btn-secondary small">Modifier</button>
            </div>
            <div className="security-item">
              <div>
                <p className="bold">Authentification forte (MFA)</p>
                <p className="text-secondary small">Protégez votre compte avec un code unique</p>
              </div>
              <button className="btn-secondary small">Activer</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
