'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa, orderStatusLabel } from '@/lib/format';
import { useEffect, useState } from 'react';

export default function AdminOrders() {
  const [data, setData] = useState<any[] | null>(null);
  const [quote, setQuote] = useState<Record<string, string>>({});
  const load = () =>
    api<{ data: any[] }>('/admin/orders?limit=50')
      .then((r) => setData(r.data ?? []))
      .catch(() => setData([]));
  useEffect(() => {
    load();
  }, []);
  return (
    <div>
      <h1 className="display text-3xl">Commandes</h1>
      {data === null && <PageLoader label="Chargement des commandes…" />}
      <div className="mt-4 space-y-3">
        {(data ?? []).map((o) => (
          <div key={o.id} className="space-y-2 rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex justify-between">
              <p className="font-semibold">{o.reference}</p>
              <Badge tone={statusTone(o.status)}>{orderStatusLabel[o.status]}</Badge>
            </div>
            <p>{formatCfa(o.total)} · {o.customer?.user?.firstName}</p>
            <Select
              defaultValue={o.status}
              onChange={async (e) => {
                await api(`/admin/orders/${o.id}/status`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: e.target.value }),
                });
                load();
              }}
            >
              {Object.keys(orderStatusLabel).map((s) => (
                <option key={s} value={s}>
                  {orderStatusLabel[s]}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Input placeholder="Montant devis" value={quote[o.id] ?? ''} onChange={(e) => setQuote({ ...quote, [o.id]: e.target.value })} />
              <Button
                onClick={async () => {
                  await api(`/admin/orders/${o.id}/quote`, {
                    method: 'POST',
                    body: JSON.stringify({
                      description: 'Devis fournisseur',
                      totalAmount: Number(quote[o.id]),
                    }),
                  });
                  load();
                }}
              >
                Envoyer devis
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
