'use client';

import { BookingSteps } from '@/components/booking/steps';
import { api } from '@/lib/api';
import { formatDate, formatTime } from '@/lib/format';
import { useBooking } from '@/stores/booking';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

export default function SlotsPage() {
  const booking = useBooking();
  const router = useRouter();
  const [slots, setSlots] = useState<any[]>([]);
  const [day, setDay] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (booking.serviceId) params.set('service_id', booking.serviceId);
    if (booking.zoneId) params.set('zone_id', booking.zoneId);
    if (booking.interventionType) params.set('intervention_type', booking.interventionType);
    api<any[]>(`/availability?${params}`, { auth: false })
      .then((list) => {
        setSlots(list);
        if (list[0]) setDay(new Date(list[0].startAt).toDateString());
      })
      .catch(() => setSlots([]));
  }, [booking.serviceId, booking.zoneId, booking.interventionType]);

  const days = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const s of slots) {
      const key = new Date(s.startAt).toDateString();
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map.entries()];
  }, [slots]);

  const visible = days.find(([k]) => k === day)?.[1] ?? slots;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <BookingSteps current={2} />
      <h1 className="display text-3xl text-navy">Votre créneau</h1>
      <p className="mt-1 text-sm text-muted">Choisissez le jour, puis l’heure. Un tap suffit.</p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {days.map(([key, list]) => (
          <button
            key={key}
            onClick={() => setDay(key)}
            className={`shrink-0 rounded-xl px-3 py-2 text-left text-sm ring-1 ${
              day === key ? 'bg-navy text-white ring-navy' : 'bg-white ring-line'
            }`}
          >
            <p className="font-semibold capitalize">{formatDate(list[0].startAt).replace(',', '')}</p>
            <p className="text-xs opacity-70">{list.length} dispo.</p>
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {visible.map((s) => (
          <button
            key={s.id}
            className="rounded-xl bg-white px-3 py-3 text-center ring-1 ring-line transition hover:ring-amber"
            onClick={() => {
              booking.set({ timeSlotId: s.id });
              router.push('/diagnostic/vehicule');
            }}
          >
            <p className="font-semibold text-navy">{formatTime(s.startAt)}</p>
            <p className="text-[11px] text-muted">{formatTime(s.endAt)}</p>
          </button>
        ))}
      </div>
      {!slots.length && <p className="mt-6 text-sm text-muted">Aucun créneau pour le moment. Revenez un peu plus tard.</p>}
    </div>
  );
}
