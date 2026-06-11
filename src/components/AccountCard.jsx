import React, { useState } from 'react';
import { CreditCard, Lock, Unlock, Settings, ShieldAlert } from 'lucide-react';
import * as accountsApi from '../api/accounts';

const formatBalance = (val) => new Intl.NumberFormat('fr-FR').format(val || 0);

const AccountCard = ({ account, onUpdate, role }) => {
  const isFrozen = account.status === 'FROZEN';
  const isPendingKyc = account.status === 'PENDING_KYC';
  const isStaff = role === 'ADMIN' || role === 'BACK_OFFICE';
  const [showLimits, setShowLimits] = useState(false);
  const [saving, setSaving] = useState(false);
  const [limitsForm, setLimitsForm] = useState({
    daily_limit: account.daily_limit,
    monthly_limit: account.monthly_limit,
    temporary_limit: account.temporary_limit ?? '',
  });

  const handleToggleFreeze = async () => {
    try {
      if (isFrozen) {
        await accountsApi.unfreezeAccount(account.id);
      } else {
        await accountsApi.freezeAccount(account.id);
      }
      onUpdate();
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    }
  };

  const openLimits = () => {
    setLimitsForm({
      daily_limit: account.daily_limit,
      monthly_limit: account.monthly_limit,
      temporary_limit: account.temporary_limit ?? '',
    });
    setShowLimits(true);
  };

  const handleSaveLimits = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isStaff) {
        await accountsApi.updateAccountLimits(account.id, {
          daily_limit: parseFloat(limitsForm.daily_limit),
          monthly_limit: parseFloat(limitsForm.monthly_limit),
        });
      } else {
        const payload = {};
        if (limitsForm.temporary_limit !== '' && limitsForm.temporary_limit != null) {
          payload.temporary_limit = parseFloat(limitsForm.temporary_limit);
        }
        await accountsApi.updateAccountProfile(account.id, payload);
      }
      setShowLimits(false);
      onUpdate();
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const dailyLimit = Number(account.daily_limit) || 0;
  const effectiveDaily = account.temporary_limit != null
    ? Math.min(dailyLimit, Number(account.temporary_limit) || dailyLimit)
    : dailyLimit;

  return (
    <>
      <div className={`glass account-card ${isFrozen ? 'frozen' : ''} ${isPendingKyc ? 'pending-kyc' : ''}`}>
        <div className="card-header">
          <div>
            <p className="bold">{account.account_type}</p>
            <p className="mono rib">{account.rib}</p>
          </div>
          {isPendingKyc ? (
            <ShieldAlert size={24} className="text-warning animate-pulse" />
          ) : (
            <CreditCard size={24} color={isFrozen ? 'var(--danger)' : 'var(--accent-color)'} />
          )}
        </div>

        <div className="balance-area">
          <span className="currency">XAF</span>
          <h2 className="balance">{formatBalance(account.balance)}</h2>
          <p className="text-secondary tiny">
            Plafond jour : {formatBalance(effectiveDaily)} XAF
            {account.temporary_limit != null && ' (temp. actif)'}
          </p>
          {isPendingKyc && <p className="text-warning tiny">En attente de validation KYC</p>}
        </div>

        <div className="card-footer">
          <span className={`status-badge ${(account.status || 'unknown').toLowerCase().replace('_', '-')}`}>
            {isPendingKyc ? 'VÉRIFICATION' : account.status}
          </span>

          <div className="card-actions">
            {account.status === 'ACTIVE' && (
              <button className="action-circle" title="Plafonds" onClick={openLimits}>
                <Settings size={16} />
              </button>
            )}
            {isStaff && account.status !== 'CLOSED' && (
              <button
                className={`action-circle ${isFrozen ? 'danger' : ''}`}
                title={isFrozen ? 'Dégeler' : 'Geler'}
                onClick={handleToggleFreeze}
                disabled={isPendingKyc}
              >
                {isFrozen ? <Unlock size={16} /> : <Lock size={16} />}
              </button>
            )}
          </div>
        </div>

        {isFrozen && <div className="frozen-overlay">GELÉ</div>}
        {isPendingKyc && <div className="pending-overlay">VÉRIFICATION KYC</div>}
      </div>

      {showLimits && (
        <div className="modal-overlay" onClick={() => setShowLimits(false)}>
          <div
            className="glass modal-content animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Plafonds — {account.rib}</h2>
            <form onSubmit={handleSaveLimits}>
              {isStaff ? (
                <>
                  <div className="form-group">
                    <label>Plafond journalier (XAF)</label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={limitsForm.daily_limit}
                      onChange={(e) => setLimitsForm({ ...limitsForm, daily_limit: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Plafond mensuel (XAF)</label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={limitsForm.monthly_limit}
                      onChange={(e) => setLimitsForm({ ...limitsForm, monthly_limit: e.target.value })}
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="form-group">
                  <label>Plafond temporaire (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    placeholder={`Max ${formatBalance(account.daily_limit)}`}
                    value={limitsForm.temporary_limit}
                    onChange={(e) => setLimitsForm({ ...limitsForm, temporary_limit: e.target.value })}
                  />
                  <small className="help-text">
                    Plafond journalier du compte : {formatBalance(account.daily_limit)} XAF.
                    Laissez vide pour utiliser le plafond standard.
                  </small>
                </div>
              )}
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowLimits(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AccountCard;
