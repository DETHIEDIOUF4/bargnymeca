'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatCfa, orderStatusLabel } from '@/lib/format';
import { WAVE_PAYMENT_LINK } from '@/lib/wave';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<any>(null);
  const load = () => api<any>(`/orders/${id}`).then(setO);
  useEffect(() => {
    load();
  }, [id]);
  if (!o) return <PageLoader />;
  const quote = o.quotes?.find((q: any) => q.status === 'SENT');
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <h1 className="display text-3xl">{o.reference}</h1>
      <Badge tone={statusTone(o.status)}>{orderStatusLabel[o.status]}</Badge>
      <p className="text-2xl font-bold">{formatCfa(o.total)}</p>
      {o.items?.map((i: any) => (
        <p key={i.id} className="text-sm">
          {i.quantity} × {i.product?.name} — {formatCfa(i.totalPrice)}
        </p>
      ))}
      {quote && (
        <div className="rounded-2xl bg-amber/20 p-4">
          <p className="font-semibold">Devis {quote.reference}</p>
          <p>{quote.description}</p>
          <p>{formatCfa(quote.totalAmount)}</p>
          <Button className="mt-3 w-full" onClick={async () => { await api(`/orders/${o.id}/accept-quote`, { method: 'POST' }); toast.success('Devis accepté'); load(); }}>
            Accepter le devis
          </Button>
        </div>
      )}
      {o.payment && (
        <a
          href={o.payment.paymentLink || WAVE_PAYMENT_LINK}
          className="block rounded-2xl bg-amber py-3 text-center font-semibold"
          target="_blank"
          rel="noreferrer"
        >
          Payer {formatCfa(o.payment.amount)} avec Wave
        </a>
      )}
      {o.payment && o.payment.status === 'PENDING' && (
        <Button variant="dark" className="w-full" onClick={async () => { await api(`/payments/${o.payment.id}/declare`, { method: 'POST', body: '{}' }); toast.success('Déclaré'); load(); }}>
          Déclarer le paiement
        </Button>
      )}
    </div>
  );
}
