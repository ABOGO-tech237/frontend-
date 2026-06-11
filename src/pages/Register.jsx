import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, AlertCircle, UserPlus } from 'lucide-react';
import * as authApi from '../api/auth';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      return setError('Les mots de passe ne correspondent pas');
    }

    setLoading(true);
    try {
      await authApi.register({
        email: formData.email,
        full_name: formData.full_name,
        password: formData.password
      });
      navigate('/login', { state: { message: 'Compte créé avec succès. Connectez-vous.' } });
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="glass login-card animate-fade-in" style={{maxWidth: '460px'}}>
        <div className="logo-section">
          <UserPlus size={48} color="var(--accent-color)" />
          <h1>Rejoindre <span style={{color: 'var(--accent-color)'}}>BankAPI</span></h1>
          <p>Créez votre profil client aujourd'hui</p>
        </div>
        
        {error && (
          <div className="error-alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Nom Complet</label>
            <input 
              type="text" 
              value={formData.full_name} 
              onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              placeholder="ex: Jean Dupont"
              required
            />
          </div>
          <div className="input-group">
            <label>Adresse E-mail</label>
            <input 
              type="email" 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="votre@email.com"
              required
            />
          </div>
          <div className="input-group">
            <label>Mot de Passe</label>
            <input 
              type="password" 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              placeholder="••••••••"
              required
            />
          </div>
          <div className="input-group">
            <label>Confirmer le Mot de Passe</label>
            <input 
              type="password" 
              value={formData.confirmPassword} 
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Création en cours...' : 'Créer mon compte'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Déjà inscrit ? <Link to="/login">Se Connecter</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
