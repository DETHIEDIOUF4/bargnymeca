'use client';

import { CancelAppointmentDialog } from '@/components/booking/cancel-dialog';
import { PageLoader } from '@/components/ui/loader';
import { Badge, statusTone } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { getDeviceId } from '@/lib/device';
import { appointmentStatusLabel, formatCfa, formatDate, formatTime, paymentStatusLabel } from '@/lib/format';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function GuestAppointments() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [toCancel, setToCancel] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = () => {
    const req = user
      ? api<any[]>('/appointments/me')
      : api<any[]>(`/appointments/guest?deviceId=${getDeviceId()}`, { auth: false });
    req.then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, [user]);

  async function confirmCancel(requestRefund: boolean) {
    if (!toCancel) return;
    setBusy(true);
    try {
      if (user) {
        await api(`/appointments/${toCancel.id}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ requestRefund }),
        });
      } else {
        await api(`/appointments/guest/${toCancel.id}/cancel`, {
          method: 'POST',
          auth: false,
          body: JSON.stringify({ deviceId: getDeviceId(), requestRefund }),
        });
      }
      toast.success(requestRefund ? 'Annulé. Remboursement demandé.' : 'Rendez-vous annulé');
      setToCancel(null);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="display text-3xl text-navy">Mes rendez-vous</h1>
      <p className="mt-1 text-sm text-muted">
        Conservés sur cet appareil, sans compte. Vous pouvez annuler ou changer le créneau.
        {user ? null : (
          <>
            {' '}
            <Link href="/connexion" className="font-semibold text-amber-2">
              Se connecter
            </Link>
          </>
        )}
      </p>
      {loading && items.length === 0 && <PageLoader label="Chargement des rendez-vous…" />}
      <div className="mt-5 space-y-3">
        {items.map((a) => {
          const confirmed = a.status === 'CONFIRMED';
          const home = a.interventionType === 'HOME';
          const when = a.timeSlot ? `${formatDate(a.timeSlot.startAt)} · ${formatTime(a.timeSlot.startAt)}` : '';
          const canEdit = !['COMPLETED', 'CANCELLED', 'IN_PROGRESS'].includes(a.status);
          return (
            <div key={a.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{a.reference}</p>
                  <p className="text-sm text-muted">{a.service?.name} · {when}</p>
                  <p className="text-sm">{formatCfa(a.price)}</p>
                </div>
                <Badge tone={statusTone(a.status)}>{appointmentStatusLabel[a.status]}</Badge>
              </div>
              {a.payment?.status === 'REFUND_PENDING' && (
                <p className="mt-3 rounded-xl bg-sand p-3 text-sm">Remboursement demandé. Traitement en cours.</p>
              )}
              {a.payment?.status === 'REFUNDED' && (
                <p className="mt-3 rounded-xl bg-sand p-3 text-sm">Remboursé ({paymentStatusLabel.REFUNDED}).</p>
              )}
              {confirmed && home && (
                <p className="mt-3 rounded-xl bg-sand p-3 text-sm">
                  Rendez-vous validé. Restez disponible ce jour-là pour le diagnostic à domicile.
                </p>
              )}
              {confirmed && !home && (
                <p className="mt-3 rounded-xl bg-sand p-3 text-sm">
                  Rendez-vous validé. Merci de vous présenter au garage 10 minutes avant pour une meilleure prise en
                  charge.
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/diagnostic/paiement/${a.reference}`} className="text-sm font-semibold text-amber-2">
                  Paiement
                </Link>
                {canEdit && (
                  <>
                    <Link href={`/rendez-vous/${a.reference}/creneau`} className="text-sm font-semibold">
                      Modifier le créneau
                    </Link>
                    <button className="text-sm font-semibold text-red-700" onClick={() => setToCancel(a)}>
                      Annuler
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {!items.length && <p className="text-muted">Aucun rendez-vous sur cet appareil pour le moment.</p>}
      </div>
      <CancelAppointmentDialog
        appointment={toCancel}
        busy={busy}
        onClose={() => setToCancel(null)}
        onConfirm={confirmCancel}
      />
    </div>
  );
}
