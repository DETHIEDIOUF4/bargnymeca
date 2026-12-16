'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { ButtonLink } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { getDeviceId } from '@/lib/device';
import { appointmentStatusLabel, formatDate, formatTime, paymentStatusLabel } from '@/lib/format';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();
  const { user } = useAuth();
  const [appt, setAppt] = useState<any>(null);

  useEffect(() => {
    const deviceId = getDeviceId();
    const load = user
      ? api<any>(`/appointments/${reference}`).catch(() =>
          api<any>(`/appointments/guest/${reference}?deviceId=${deviceId}`, { auth: false }),
        )
      : api<any>(`/appointments/guest/${reference}?deviceId=${deviceId}`, { auth: false });
    load.then(setAppt);
  }, [reference, user]);

  if (!appt) return <PageLoader />;
  const confirmed = appt.status === 'CONFIRMED';
  const home = appt.interventionType === 'HOME';
  const when = appt.timeSlot ? `${formatDate(appt.timeSlot.startAt)} à ${formatTime(appt.timeSlot.startAt)}` : '';

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="display text-3xl text-navy">Dossier {appt.reference}</h1>
      <div className="mt-5 space-y-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
        <div className="flex justify-between">
          <span>Paiement</span>
          <Badge tone={statusTone(appt.payment?.status ?? appt.paymentStatus)}>
            {paymentStatusLabel[appt.payment?.status ?? appt.paymentStatus] ?? appt.paymentStatus}
          </Badge>
        </div>
        <div className="flex justify-between">
          <span>Rendez-vous</span>
          <Badge tone={statusTone(appt.status)}>{appointmentStatusLabel[appt.status]}</Badge>
        </div>
        {when && <p className="text-sm font-medium">{when}</p>}
        {confirmed && home && (
          <p className="rounded-xl bg-sand p-3 text-sm">
            Rendez-vous validé. Merci de rester disponible le {when} pour le diagnostic à domicile.
          </p>
        )}
        {confirmed && !home && (
          <p className="rounded-xl bg-sand p-3 text-sm">
            Rendez-vous validé. Merci de vous présenter au garage 10 minutes avant ({when}) pour une meilleure prise en
            charge.
          </p>
        )}
        {!confirmed && (
          <p className="text-sm text-muted">
            En attente de vérification du paiement puis de validation. Le statut restera visible sur cet appareil.
          </p>
        )}
      </div>
      <ButtonLink href="/rendez-vous" className="mt-6 w-full" variant="dark">
        Suivre mes rendez-vous
      </ButtonLink>
    </div>
  );
}
