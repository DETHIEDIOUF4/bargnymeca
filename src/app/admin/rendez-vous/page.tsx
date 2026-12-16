'use client';

import { Badge, statusTone } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { appointmentStatusLabel, formatCfa } from '@/lib/format';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function AdminAppointments() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () =>
    api<{ data: any[] }>('/admin/appointments?page=1&limit=50')
      .then((r) => setData(r.data ?? []))
      .catch((e: any) => toast.error(e.message))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  return (
    <div>
      <h1 className="display text-3xl">Rendez-vous</h1>
      {loading && data.length === 0 && <PageLoader label="Chargement des rendez-vous…" />}
      <div className="mt-4 space-y-3">
        {data.map((a) => (
          <div key={a.id} className="rounded-3xl bg-white p-4 ring-1 ring-line">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{a.reference} · {formatCfa(a.price)}</p>
              <Badge tone={statusTone(a.status)}>{appointmentStatusLabel[a.status]}</Badge>
            </div>
            <p className="text-sm text-muted">
              {a.customer?.user?.firstName} {a.customer?.user?.lastName} · {a.service?.name} · {a.zone?.name}
            </p>
            <p className="text-xs text-muted">Paiement : {a.payment?.status} · {a.payment?.reference}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="dark"
                onClick={async () => {
                  try {
                    await api(`/admin/appointments/${a.id}/validate`, { method: 'PATCH' });
                    toast.success('Validé');
                    load();
                  } catch (e: any) {
                    toast.error(e.message);
                  }
                }}
              >
                Valider
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await api(`/admin/appointments/${a.id}/reject`, {
                    method: 'PATCH',
                    body: JSON.stringify({ comment: 'Refus administratif .' }),
                  });
                  load();
                }}
              >
                Refuser
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
