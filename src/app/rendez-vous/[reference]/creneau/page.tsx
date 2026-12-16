'use client';

import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { getDeviceId } from '@/lib/device';
import { formatDate, formatTime } from '@/lib/format';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function ReschedulePage() {
  const { reference } = useParams<{ reference: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [slots, setSlots] = useState<any[]>([]);
  const [appt, setAppt] = useState<any>(null);

  useEffect(() => {
    const deviceId = getDeviceId();
    const load = user
      ? api<any>(`/appointments/${reference}`)
      : api<any>(`/appointments/guest/${reference}?deviceId=${deviceId}`, { auth: false });
    load.then((a) => {
      setAppt(a);
      api<any[]>(
        `/availability?zone_id=${a.zoneId}&intervention_type=${a.interventionType}`,
        { auth: false },
      ).then(setSlots);
    });
  }, [reference, user]);

  async function pick(timeSlotId: string) {
    try {
      if (user) {
        await api(`/appointments/${appt.id}/reschedule`, {
          method: 'POST',
          body: JSON.stringify({ timeSlotId }),
        });
      } else {
        await api(`/appointments/guest/${appt.id}/reschedule`, {
          method: 'POST',
          auth: false,
          body: JSON.stringify({ deviceId: getDeviceId(), timeSlotId }),
        });
      }
      toast.success('Créneau mis à jour');
      router.push('/rendez-vous');
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="display text-3xl text-navy">Changer le créneau</h1>
      <p className="mt-1 text-sm text-muted">{appt?.reference}</p>
      <div className="mt-5 space-y-2">
        {slots.map((s) => (
          <button
            key={s.id}
            className="w-full rounded-xl bg-white p-3 text-left ring-1 ring-line"
            onClick={() => pick(s.id)}
          >
            {formatDate(s.startAt)} · {formatTime(s.startAt)}
          </button>
        ))}
      </div>
      <Button variant="ghost" className="mt-4 w-full" onClick={() => router.push('/rendez-vous')}>
        Retour
      </Button>
    </div>
  );
}
