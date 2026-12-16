'use client';

import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { Field, Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cacheAppointment, getDeviceId, readCachedAppointment } from '@/lib/device';
import { formatCfa } from '@/lib/format';
import { WAVE_PAYMENT_LINK } from '@/lib/wave';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function PaymentPage() {
  const { reference } = useParams<{ reference: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appt, setAppt] = useState<any>(null);
  const [tx, setTx] = useState('');

  useEffect(() => {
    const cached = readCachedAppointment();
    if (cached?.reference === reference) setAppt(cached);
    if (loading) return;
    const deviceId = getDeviceId();
    const load = user
      ? api<any>(`/appointments/${reference}`).catch(() =>
          api<any>(`/appointments/guest/${reference}?deviceId=${deviceId}`, { auth: false }),
        )
      : api<any>(`/appointments/guest/${reference}?deviceId=${deviceId}`, { auth: false });
    load.then((a) => {
      setAppt(a);
      cacheAppointment(a);
    }).catch((e) => toast.error(e.message));
  }, [reference, user, loading]);

  if (!appt) return <PageLoader />;
  const payment = appt.payment;
  const waveLink = payment?.paymentLink || WAVE_PAYMENT_LINK;

  async function declare() {
    try {
      if (user) {
        await api(`/payments/${payment.id}/declare`, {
          method: 'POST',
          body: JSON.stringify({ transactionReference: tx || undefined }),
        });
      } else {
        await api(`/payments/guest/${payment.id}/declare`, {
          method: 'POST',
          auth: false,
          body: JSON.stringify({ deviceId: getDeviceId(), transactionReference: tx || undefined }),
        });
      }
      toast.success('Paiement déclaré. Vérification en cours.');
      router.push(`/diagnostic/confirmation/${appt.reference}`);
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-8">
      <h1 className="display text-3xl text-navy">Paiement Wave</h1>
      <div className="rounded-2xl bg-navy p-5 text-white">
        <p className="text-sm text-white/70">{appt.reference}</p>
        <p className="display mt-2 text-4xl">{formatCfa(appt.price)}</p>
        <p className="mt-2 text-sm">Diagnostic {appt.service?.name}</p>
      </div>
      <a
        href={waveLink}
        target="_blank"
        rel="noreferrer"
        className="block rounded-xl bg-amber py-3 text-center font-semibold text-white"
      >
        Payer {formatCfa(appt.price)} avec Wave
      </a>
      <p className="text-sm text-muted">
        Ouvrez Wave, réglez le montant exact, puis déclarez le paiement. L’équipe confirme dans Wave Business.
      </p>
      <Field label="Référence de transaction (facultatif)">
        <Input value={tx} onChange={(e) => setTx(e.target.value)} />
      </Field>
      <Button className="w-full" onClick={declare}>
        Déclarer mon paiement
      </Button>
    </div>
  );
}
