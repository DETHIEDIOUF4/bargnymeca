'use client';

import { BookingSteps } from '@/components/booking/steps';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa } from '@/lib/format';
import { useBooking } from '@/stores/booking';
import { Home, Warehouse } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LocationPage() {
  const booking = useBooking();
  const router = useRouter();
  const [zones, setZones] = useState<any[]>([]);
  const [garages, setGarages] = useState<any[]>([]);
  const [loadingPrice, setLoadingPrice] = useState(false);

  useEffect(() => {
    api<any[]>('/zones', { auth: false }).then(setZones);
    api<any[]>('/garages', { auth: false }).then(setGarages);
  }, []);

  useEffect(() => {
    if (!booking.serviceId || !booking.zoneId || !booking.interventionType) return;
    setLoadingPrice(true);
    api<any>(
      `/pricing?serviceId=${booking.serviceId}&zoneId=${booking.zoneId}&interventionType=${booking.interventionType}`,
      { auth: false },
    )
      .then((q) => booking.set({ price: q.price }))
      .catch(() => booking.set({ price: null }))
      .finally(() => setLoadingPrice(false));
  }, [booking.serviceId, booking.zoneId, booking.interventionType]);

  const ready = Boolean(booking.zoneId && booking.interventionType);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <BookingSteps current={1} />
      <h1 className="display text-3xl text-navy">Où intervenir ?</h1>
      <p className="mt-1 text-sm text-muted">Le tarif s’affiche tout de suite selon la zone.</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {([
          { t: 'HOME' as const, label: 'À domicile', icon: Home },
          { t: 'GARAGE' as const, label: 'Au garage', icon: Warehouse },
        ]).map((opt) => (
          <button
            key={opt.t}
            onClick={() => booking.set({ interventionType: opt.t, garageId: opt.t === 'HOME' ? null : booking.garageId })}
            className={`rounded-2xl p-4 text-left ring-1 transition ${
              booking.interventionType === opt.t ? 'bg-navy text-white ring-navy' : 'bg-white ring-line'
            }`}
          >
            <opt.icon className="h-5 w-5" />
            <p className="mt-2 font-semibold">{opt.label}</p>
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {booking.interventionType === 'GARAGE' ? (
          <Field label="Garage">
            <Select
              value={booking.garageId ?? ''}
              onChange={(e) => {
                const g = garages.find((x) => x.id === e.target.value);
                booking.set({ garageId: e.target.value, zoneId: g?.zoneId ?? g?.zone?.id });
              }}
            >
              <option value="">Choisir un garage</option>
              {garages.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} — {g.zone?.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : booking.interventionType === 'HOME' ? (
          <>
            <Field label="Zone de diagnostic">
              <Select value={booking.zoneId ?? ''} onChange={(e) => booking.set({ zoneId: e.target.value })}>
                <option value="">Choisir la zone</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Quartier">
                <Input value={booking.neighborhood} onChange={(e) => booking.set({ neighborhood: e.target.value })} />
              </Field>
              <Field label="Téléphone">
                <Input
                  type="tel"
                  value={booking.contactPhone}
                  onChange={(e) => booking.set({ contactPhone: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Adresse">
              <Input
                value={booking.address}
                onChange={(e) => booking.set({ address: e.target.value, city: booking.city || zones.find((z) => z.id === booking.zoneId)?.name || '' })}
                placeholder="Rue, villa, indications"
              />
            </Field>
          </>
        ) : null}

        {booking.price != null && (
          <div className="rounded-2xl bg-navy px-4 py-3 text-white">
            <p className="text-xs uppercase tracking-wider text-white/60">Montant</p>
            <p className="display text-2xl">{loadingPrice ? '…' : formatCfa(booking.price)}</p>
          </div>
        )}

        <Button className="w-full" disabled={!ready} onClick={() => router.push('/diagnostic/creneaux')}>
          Choisir un créneau
        </Button>
      </div>
    </div>
  );
}
