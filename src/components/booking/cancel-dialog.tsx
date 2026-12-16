'use client';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { formatCfa } from '@/lib/format';
import { useEffect, useState } from 'react';

export function CancelAppointmentDialog({
  appointment,
  busy,
  onClose,
  onConfirm,
}: {
  appointment: any | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (requestRefund: boolean) => void;
}) {
  const paid = appointment?.payment && ['DECLARED', 'VERIFIED'].includes(appointment.payment.status);
  const [requestRefund, setRequestRefund] = useState(true);
  useEffect(() => {
    setRequestRefund(true);
  }, [appointment?.id]);

  return (
    <Dialog open={Boolean(appointment)} title="Confirmer l’annulation" onClose={onClose}>
      {appointment && (
        <>
          <p className="mt-2 text-sm text-muted">
            Annuler <span className="font-semibold text-navy">{appointment.reference}</span> ({formatCfa(appointment.price)})
            ? Le créneau sera libéré.
          </p>
          {paid ? (
            <label className="mt-4 flex items-start gap-3 rounded-xl bg-sand p-3 text-sm">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-amber"
                checked={requestRefund}
                onChange={(e) => setRequestRefund(e.target.checked)}
              />
              <span>
                Demander le remboursement de <strong>{formatCfa(appointment.payment.amount)}</strong>. L’équipe
                traitera la demande.
              </span>
            </label>
          ) : (
            <p className="mt-4 rounded-xl bg-sand p-3 text-sm">Aucun paiement à rembourser pour ce dossier.</p>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button variant="ghost" type="button" onClick={onClose} disabled={busy}>
              Retour
            </Button>
            <Button
              variant="danger"
              type="button"
              disabled={busy}
              onClick={() => onConfirm(Boolean(paid && requestRefund))}
            >
              {busy ? 'Annulation…' : 'Oui, annuler'}
            </Button>
          </div>
        </>
      )}
    </Dialog>
  );
}
