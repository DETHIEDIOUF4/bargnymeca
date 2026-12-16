'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function InterventionsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<Record<string, string>>({});
  const load = () => api<any[]>('/diagnosticians/appointments').then(setItems);
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="display text-3xl">Interventions</h1>
      {items.map((a) => (
        <div key={a.id} className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line">
          <p className="font-semibold">
            {a.reference} · {a.vehicle?.brand} {a.vehicle?.model}
          </p>
          <p className="text-sm text-muted">{a.problemDescription}</p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={async () => {
                await api(`/diagnosticians/appointments/${a.id}/status`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: 'IN_PROGRESS' }),
                });
                load();
              }}
            >
              En cours
            </Button>
            <Button
              variant="dark"
              onClick={async () => {
                await api(`/diagnosticians/appointments/${a.id}/status`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: 'COMPLETED' }),
                });
                load();
              }}
            >
              Terminé
            </Button>
          </div>
          <Textarea
            placeholder="Compte rendu"
            value={summary[a.id] ?? a.report?.summary ?? ''}
            onChange={(e) => setSummary({ ...summary, [a.id]: e.target.value })}
          />
          <Button
            onClick={async () => {
              await api(`/diagnosticians/appointments/${a.id}/report`, {
                method: 'POST',
                body: JSON.stringify({ summary: summary[a.id] }),
              });
              toast.success('Compte rendu enregistré');
            }}
          >
            Enregistrer le compte rendu
          </Button>
        </div>
      ))}
    </div>
  );
}
