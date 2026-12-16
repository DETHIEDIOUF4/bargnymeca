'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa, paymentStatusLabel } from '@/lib/format';
import { WAVE_PAYMENT_LINK } from '@/lib/wave';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function AdminPayments() {
  const [data, setData] = useState<any[] | null>(null);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [tx, setTx] = useState<Record<string, string>>({});
  const load = () =>
    api<{ data: any[] }>('/admin/payments?limit=50')
      .then((r) => setData(r.data ?? []))
      .catch(() => setData([]));
  useEffect(() => {
    load();
  }, []);
  return (
    <div>
      <h1 className="display text-3xl">Paiements Wave</h1>
      <p className="mt-2 text-sm text-muted">Vérifiez toujours la transaction dans Wave Business avant de marquer VERIFIED.</p>
      {data === null && <PageLoader label="Chargement des paiements…" />}
      <div className="mt-4 space-y-3">
        {(data ?? []).map((p) => (
          <div key={p.id} className="space-y-2 rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex justify-between">
              <p className="font-semibold">{p.reference} · {formatCfa(p.amount)}</p>
              <Badge tone={statusTone(p.status)}>{paymentStatusLabel[p.status]}</Badge>
            </div>
            <p className="text-xs text-muted">
              {p.appointmentId ? `RDV ${p.appointmentId.slice(0, 8)}` : `CMD ${p.orderId?.slice(0, 8)}`}
            </p>
            <Input
              placeholder="Lien Wave Business"
              value={links[p.id] ?? p.paymentLink ?? WAVE_PAYMENT_LINK}
              onChange={(e) => setLinks({ ...links, [p.id]: e.target.value })}
            />
            <Button
              variant="ghost"
              onClick={async () => {
                await api(`/admin/payments/${p.id}/link`, {
                  method: 'POST',
                  body: JSON.stringify({ paymentLink: links[p.id] || WAVE_PAYMENT_LINK }),
                });
                toast.success('Lien enregistré');
                load();
              }}
            >
              Associer le lien
            </Button>
            <Input
              placeholder="Référence transaction Wave"
              value={tx[p.id] ?? ''}
              onChange={(e) => setTx({ ...tx, [p.id]: e.target.value })}
            />
            <div className="flex gap-2">
              <Button
                onClick={async () => {
                  await api(`/admin/payments/${p.id}/verify`, {
                    method: 'PATCH',
                    body: JSON.stringify({ transactionReference: tx[p.id] || undefined }),
                  });
                  toast.success('Vérifié');
                  load();
                }}
              >
                Vérifier
              </Button>
              <Button variant="danger" onClick={async () => { await api(`/admin/payments/${p.id}/reject`, { method: 'PATCH' }); load(); }}>
                Rejeter
              </Button>
              {(p.status === 'REFUND_PENDING' || p.status === 'VERIFIED') && (
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await api(`/admin/payments/${p.id}/refund-status`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: p.status === 'REFUND_PENDING' ? 'REFUNDED' : 'REFUND_PENDING' }),
                    });
                    toast.success(p.status === 'REFUND_PENDING' ? 'Remboursé' : 'Remboursement en cours');
                    load();
                  }}
                >
                  {p.status === 'REFUND_PENDING' ? 'Marquer remboursé' : 'Remboursement'}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
