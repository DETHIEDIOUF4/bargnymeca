'use client';

import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatDate, formatTime } from '@/lib/format';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const defaultRules = [1, 2, 3, 4, 5].map((d) => ({
  dayOfWeek: d,
  startTime: '09:00',
  endTime: '17:00',
  durationMinutes: 60,
  breakMinutes: 15,
}));
defaultRules.push({ dayOfWeek: 6, startTime: '09:00', endTime: '13:00', durationMinutes: 60, breakMinutes: 15 });

export default function PlanningPage() {
  const [slots, setSlots] = useState<any[]>([]);
  const load = () => api<any[]>('/diagnosticians/me/availability').then(setSlots);
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="display text-3xl">Planning</h1>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={async () => {
            await api('/diagnosticians/me/availability/rules', {
              method: 'POST',
              body: JSON.stringify({ rules: defaultRules }),
            });
            toast.success('Horaires enregistrés');
          }}
        >
          Enregistrer horaires type
        </Button>
        <Button
          variant="dark"
          onClick={async () => {
            const r = await api<{ created: number }>('/diagnosticians/me/availability/generate', {
              method: 'POST',
              body: JSON.stringify({ daysAhead: 14 }),
            });
            toast.success(`${r.created} créneaux générés`);
            load();
          }}
        >
          Générer 14 jours
        </Button>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {slots.map((s) => (
          <div key={s.id} className="flex items-center justify-between rounded-2xl bg-white p-3 text-sm ring-1 ring-line">
            <span>
              {formatDate(s.startAt)} {formatTime(s.startAt)}–{formatTime(s.endAt)} · {s.status}
            </span>
            {s.status === 'AVAILABLE' && (
              <button
                className="text-red-700"
                onClick={async () => {
                  await api(`/diagnosticians/me/availability/${s.id}`, { method: 'DELETE' });
                  load();
                }}
              >
                Retirer
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
