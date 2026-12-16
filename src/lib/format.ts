export function formatCfa(amount: number) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatTime(value: string | Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export const appointmentStatusLabel: Record<string, string> = {
  PENDING_PAYMENT: 'En attente de paiement',
  AWAITING_VALIDATION: 'En attente de validation',
  CONFIRMED: 'Confirmé',
  REJECTED: 'Refusé',
  CANCELLED: 'Annulé',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
};

export const paymentStatusLabel: Record<string, string> = {
  UNPAID: 'Impayé',
  PENDING: 'En attente',
  DECLARED: 'Déclaré',
  VERIFIED: 'Vérifié',
  REJECTED: 'Rejeté',
  REFUNDED: 'Remboursé',
  REFUND_PENDING: 'Remboursement en cours',
};

export const orderStatusLabel: Record<string, string> = {
  PENDING: 'En attente',
  QUOTE_REQUESTED: 'Devis demandé',
  QUOTE_SENT: 'Devis envoyé',
  AWAITING_PAYMENT: 'Paiement à effectuer',
  PAID: 'Payée',
  PROCESSING: 'Préparation',
  READY: 'Prête',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};
