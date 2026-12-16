'use client';

import { cn } from '@/lib/cn';
import { formatCfa } from '@/lib/format';
import { useBooking } from '@/stores/booking';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const BOOKING_STEPS = [
  { href: '/diagnostic', label: 'Service' },
  { href: '/diagnostic/localisation', label: 'Lieu' },
  { href: '/diagnostic/creneaux', label: 'Créneau' },
  { href: '/diagnostic/vehicule', label: 'Confirmation' },
];

export function BookingSteps({ current }: { current: number }) {
  const booking = useBooking();
  const router = useRouter();
  const prev = current > 0 ? BOOKING_STEPS[current - 1].href : '/';
  const pct = ((current + 1) / BOOKING_STEPS.length) * 100;

  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push(prev)}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-navy"
        >
          <ChevronLeft className="h-4 w-4" /> Retour
        </button>
        <p className="mono text-xs text-muted">
          Étape {current + 1}/{BOOKING_STEPS.length}
        </p>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-amber transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-3 grid grid-cols-4 gap-1 text-center">
        {BOOKING_STEPS.map((s, i) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className={cn(
                'block truncate text-[11px] font-semibold uppercase tracking-wide',
                i === current ? 'text-amber-2' : i < current ? 'text-navy' : 'text-muted',
              )}
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ol>
      {(booking.price || booking.interventionType) && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2 text-sm">
          <span className="text-muted">
            {booking.interventionType === 'HOME' ? 'Domicile' : booking.interventionType === 'GARAGE' ? 'Garage' : 'Diagnostic'}
          </span>
          <span className="font-semibold text-navy">
            {booking.price ? formatCfa(booking.price) : 'Tarif selon le lieu'}
          </span>
        </div>
      )}
    </div>
  );
}
