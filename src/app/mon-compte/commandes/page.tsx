'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { formatCfa, orderStatusLabel } from '@/lib/format';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function OrdersPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    api<any[]>('/orders/me').then(setItems);
  }, []);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="display text-3xl text-navy">Mes commandes</h1>
      <div className="mt-5 space-y-3">
        {items.map((o) => (
          <Link key={o.id} href={`/mon-compte/commandes/${o.id}`} className="block rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex justify-between">
              <p className="font-semibold">{o.reference}</p>
              <Badge tone={statusTone(o.status)}>{orderStatusLabel[o.status]}</Badge>
            </div>
            <p className="text-sm">{formatCfa(o.total)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
