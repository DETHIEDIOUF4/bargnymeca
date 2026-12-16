'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { api } from '@/lib/api';
import { appointmentStatusLabel, formatDate, formatTime } from '@/lib/format';
import { useEffect, useState } from 'react';

export default function DiagHome() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<any[]>('/diagnosticians/appointments')
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div>
      <h1 className="display text-3xl text-navy">Interventions</h1>
      {loading && items.length === 0 && <PageLoader />}
      <div className="mt-5 space-y-3">
        {items.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex justify-between">
              <p className="font-semibold">{a.reference}</p>
              <Badge tone={statusTone(a.status)}>{appointmentStatusLabel[a.status]}</Badge>
            </div>
            <p className="text-sm text-muted">
              {a.customer?.user?.firstName} {a.customer?.user?.lastName} · {a.customer?.user?.phone}
            </p>
            <p className="text-sm">
              {a.vehicle?.brand} {a.vehicle?.model} · {a.timeSlot && formatDate(a.timeSlot.startAt)} {a.timeSlot && formatTime(a.timeSlot.startAt)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
