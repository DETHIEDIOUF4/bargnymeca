'use client';

import { CancelAppointmentDialog } from '@/components/booking/cancel-dialog';
import { PageLoader } from '@/components/ui/loader';
import { Badge, statusTone } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { appointmentStatusLabel, formatCfa, formatDate, formatTime, paymentStatusLabel } from '@/lib/format';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function MyAppointments() {
  const [items, setItems] = useState<any[]>([]);
  const [toCancel, setToCancel] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = () =>
    api<any[]>('/appointments/me')
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="display text-3xl text-navy">Mes rendez-vous</h1>
      {loading && items.length === 0 && <PageLoader />}
      <div className="mt-5 space-y-3">
        {items.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{a.reference}</p>
                <p className="text-sm text-muted">
                  {a.service?.name} · {a.timeSlot ? `${formatDate(a.timeSlot.startAt)} ${formatTime(a.timeSlot.startAt)}` : ''}
                </p>
                <p className="text-sm">{formatCfa(a.price)}</p>
              </div>
              <Badge tone={statusTone(a.status)}>{appointmentStatusLabel[a.status]}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted">Paiement : {paymentStatusLabel[a.paymentStatus]}</p>
            {a.status === 'CONFIRMED' && a.interventionType === 'HOME' && (
              <p className="mt-3 rounded-xl bg-sand p-3 text-sm">
                Rendez-vous validé. Restez disponible ce jour-là pour le diagnostic à domicile.
              </p>
            )}
            {a.status === 'CONFIRMED' && a.interventionType === 'GARAGE' && (
              <p className="mt-3 rounded-xl bg-sand p-3 text-sm">
                Rendez-vous validé. Merci de vous présenter au garage 10 minutes avant pour une meilleure prise en
                charge.
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
              <Link href={`/diagnostic/paiement/${a.reference}`}>Paiement</Link>
              <Link href={`/diagnostic/confirmation/${a.reference}`}>Détail</Link>
              {!['COMPLETED', 'CANCELLED', 'IN_PROGRESS'].includes(a.status) && (
                <>
                  <Link href={`/rendez-vous/${a.reference}/creneau`}>Modifier le créneau</Link>
                  <button className="text-red-700" onClick={() => setToCancel(a)}>
                    Annuler
                  </button>
                </>
              )}
            </div>
            {a.payment?.status === 'REFUND_PENDING' && (
              <p className="mt-3 rounded-xl bg-sand p-3 text-sm">Remboursement demandé. Traitement en cours.</p>
            )}
            {a.report && (
              <div className="mt-3 rounded-2xl bg-sand p-3 text-sm">
                <p className="font-semibold">Compte rendu</p>
                <p>{a.report.summary}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <CancelAppointmentDialog
        appointment={toCancel}
        busy={busy}
        onClose={() => setToCancel(null)}
        onConfirm={async (requestRefund) => {
          if (!toCancel) return;
          setBusy(true);
          try {
            await api(`/appointments/${toCancel.id}/cancel`, {
              method: 'POST',
              body: JSON.stringify({ requestRefund }),
            });
            toast.success(requestRefund ? 'Annulé. Remboursement demandé.' : 'Rendez-vous annulé');
            setToCancel(null);
            load();
          } catch (e: any) {
            toast.error(e.message);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
