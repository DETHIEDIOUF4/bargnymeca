'use client';

import { BookingSteps } from '@/components/booking/steps';
import { formatCfa } from '@/lib/format';
import { SERVICE_FALLBACK, thumb } from '@/lib/media';
import { useBooking } from '@/stores/booking';
import { Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ServicePicker({ services }: { services: any[] }) {
  const set = useBooking((s) => s.set);
  const selected = useBooking((s) => s.serviceId);
  const router = useRouter();

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <BookingSteps current={0} />
      <h1 className="display text-3xl text-navy">Quel diagnostic ?</h1>
      <p className="mt-1 text-sm text-muted">Un tap, et on passe au lieu d’intervention.</p>
      <div className="mt-5 space-y-3">
        {services.map((s) => {
          const min = s.prices?.length ? Math.min(...s.prices.map((p: any) => p.price)) : null;
          const img = thumb(s.imageUrl || SERVICE_FALLBACK[s.slug] || SERVICE_FALLBACK['diagnostic-general'], 240);
          const active = selected === s.id;
          return (
            <button
              key={s.id}
              className={`flex w-full overflow-hidden rounded-2xl bg-white text-left shadow-card ring-1 transition ${
                active ? 'ring-2 ring-amber' : 'ring-line hover:ring-amber/40'
              }`}
              onClick={() => {
                set({ serviceId: s.id });
                router.push('/diagnostic/localisation');
              }}
            >
              <div className="h-24 w-24 shrink-0 bg-navy-2 bg-cover bg-center" style={{ backgroundImage: `url(${img})` }} />
              <div className="flex-1 p-3">
                <p className="font-semibold text-navy">{s.name}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted">{s.description}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-2">
                  <Clock className="h-3.5 w-3.5" />
                  {s.durationMinutes} min {min ? `· dès ${formatCfa(min)}` : ''}
                </p>
              </div>
            </button>
          );
        })}
        {!services.length && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-sand" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
