import { 
  BarChart3, Wallet, History, Shield, Users,
  Settings, LogOut, FileText, Briefcase, LayoutDashboard, ClipboardCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ role }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = role === 'ADMIN'
    ? [
        { id: 'overview', label: 'Tableau de bord', icon: <LayoutDashboard size={20} />, path: '/', roles: ['ADMIN'] },
        { id: 'agents', label: 'Agents back-office', icon: <Briefcase size={20} />, path: '/admin/agents', roles: ['ADMIN'] },
        { id: 'kyc', label: 'Validation KYC', icon: <Shield size={20} />, path: '/admin/kyc', roles: ['ADMIN'] },
        { id: 'pending', label: 'Valider retraits', icon: <ClipboardCheck size={20} />, path: '/admin/pending', roles: ['ADMIN'] },
        { id: 'fees', label: 'Tarification', icon: <Settings size={20} />, path: '/admin/fees', roles: ['ADMIN'] },
        { id: 'accounts', label: 'Gestion Comptes', icon: <Wallet size={20} />, path: '/accounts', roles: ['ADMIN'] },
        { id: 'history', label: 'Historique', icon: <History size={20} />, path: '/history', roles: ['ADMIN'] },
        { id: 'profile', label: 'Mon Profil', icon: <Users size={20} />, path: '/profile', roles: ['ADMIN'] },
      ]
    : role === 'BACK_OFFICE'
      ? [
          { id: 'overview', label: 'Tableau de bord', icon: <BarChart3 size={20} />, path: '/', roles: ['BACK_OFFICE', 'ADMIN'] },
          { id: 'accounts', label: 'Gestion Comptes', icon: <Wallet size={20} />, path: '/accounts', roles: ['BACK_OFFICE', 'ADMIN'] },
          { id: 'history', label: 'Historique', icon: <History size={20} />, path: '/history', roles: ['BACK_OFFICE', 'ADMIN'] },
          { id: 'kyc', label: 'Validation KYC', icon: <Shield size={20} />, path: '/agent/kyc', roles: ['BACK_OFFICE', 'ADMIN'] },
          { id: 'pending', label: 'Valider retraits', icon: <ClipboardCheck size={20} />, path: '/agent/pending', roles: ['BACK_OFFICE', 'ADMIN'] },
          { id: 'profile', label: 'Mon Profil', icon: <Users size={20} />, path: '/profile', roles: ['BACK_OFFICE', 'ADMIN'] },
        ]
      : [
          { id: 'overview', label: 'Tableau de Bord', icon: <BarChart3 size={20} />, path: '/', roles: ['CLIENT'] },
          { id: 'accounts', label: 'Comptes', icon: <Wallet size={20} />, path: '/accounts', roles: ['CLIENT'] },
          { id: 'transfers', label: 'Opérations', icon: <FileText size={20} />, path: '/transfers', roles: ['CLIENT'] },
          { id: 'history', label: 'Historique', icon: <History size={20} />, path: '/history', roles: ['CLIENT'] },
          { id: 'profile', label: 'Mon Profil', icon: <Users size={20} />, path: '/profile', roles: ['CLIENT'] },
        ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Shield size={32} color="var(--accent-color)" />
        <span>BankAPI</span>
      </div>
      
      <nav style={{ flex: 1 }}>
        {navItems.filter(item => item.roles.includes(role)).map(item => (
          <button 
            key={item.id}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <button onClick={handleLogout} className="logout-btn">
        <LogOut size={20} />
        <span>Déconnexion</span>
      </button>
    </aside>
  );
};

export default Sidebar;
