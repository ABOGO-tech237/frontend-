export const getTransactionSuccessMessage = (txn) => {
  if (!txn) return 'Opération enregistrée.';
  if (txn.status === 'PENDING_AGENT') {
    return 'Transaction soumise — en attente de validation par un agent back-office.';
  }
  if (txn.status === 'COMPLETED') {
    return 'Transaction effectuée avec succès.';
  }
  return `Statut : ${txn.status}`;
};
