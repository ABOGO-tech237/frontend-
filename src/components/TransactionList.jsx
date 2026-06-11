import React from 'react';
import { useNavigate } from 'react-router-dom';
import { History, ChevronRight, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { formatAmount, formatDateTime } from '../utils/format';

const TransactionList = ({ transactions = [] }) => {
  const navigate = useNavigate();
  const list = Array.isArray(transactions) ? transactions : [];

  return (
    <div className="glass transaction-panel animate-fade-in">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={20} color="var(--accent-color)" />
          <h3>Dernières Opérations</h3>
        </div>
        <button className="text-btn" onClick={() => navigate('/history')}>
          Voir tout <ChevronRight size={16} />
        </button>
      </div>

      <div className="transaction-list">
        {list.length === 0 ? (
          <div className="empty-state">
            <p className="text-secondary">Aucune transaction enregistrée.</p>
          </div>
        ) : (
          list.map((t) => (
            <div key={t.id} className="transaction-item">
              <div className={`icon-box ${t.type === 'DEPOSIT' ? 'in' : 'out'}`}>
                {t.type === 'DEPOSIT' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
              </div>
              <div className="transaction-info">
                <p className="t-desc">{t.description || t.type}</p>
                <p className="t-date text-secondary">{formatDateTime(t.created_at)}</p>
              </div>
              <div className={`t-amount mono ${t.type === 'DEPOSIT' ? 'positive' : 'negative'}`}>
                {t.type === 'DEPOSIT' ? '+' : '-'}
                {formatAmount(t.amount)}
                <span className="tiny-currency"> XAF</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionList;
