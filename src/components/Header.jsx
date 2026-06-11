import React from 'react';

const Header = ({ user, title = 'Dashboard' }) => {
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <header className="top-header">
      <div>
        <h1 style={{ fontSize: '1.5rem' }}>{title}</h1>
        <p className="text-secondary">Bienvenue, {user?.full_name || 'Utilisateur'}</p>
      </div>
      
      <div className="user-info-pill">
        <div className="role-tag">{user?.role}</div>
        <div className="avatar">
          {getInitials(user?.full_name)}
        </div>
      </div>
    </header>
  );
};

export default Header;
