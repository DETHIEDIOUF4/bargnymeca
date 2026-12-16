'use client';

import { BookingSteps } from '@/components/booking/steps';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cacheAppointment, getDeviceId } from '@/lib/device';
import { formatCfa } from '@/lib/format';
import { useBooking } from '@/stores/booking';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function VehiclePage() {
  const booking = useBooking();
  const { user } = useAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const v = booking.vehicle;

  useEffect(() => {
    if (user) api<any[]>('/vehicles').then(setVehicles).catch(() => []);
  }, [user]);

  const canSubmit =
    booking.serviceId &&
    booking.zoneId &&
    booking.timeSlotId &&
    booking.problemDescription &&
    (booking.vehicleId || (v.brand && v.model && v.year)) &&
    (user || (booking.guestName && booking.contactPhone));

  async function confirm() {
    if (!canSubmit) {
      toast.error('Complétez le véhicule, vos coordonnées et le problème');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        serviceId: booking.serviceId,
        zoneId: booking.zoneId,
        interventionType: booking.interventionType,
        timeSlotId: booking.timeSlotId,
        vehicleId: booking.vehicleId || undefined,
        vehicle: booking.vehicleId
          ? undefined
          : {
              brand: v.brand,
              model: v.model,
              year: Number(v.year),
              engine: v.engine || undefined,
              registration: v.registration || undefined,
              mileage: v.mileage ? Number(v.mileage) : undefined,
            },
        garageId: booking.garageId || undefined,
        interventionAddress: booking.address || undefined,
        city: booking.city || undefined,
        neighborhood: booking.neighborhood || undefined,
        contactPhone: booking.contactPhone,
        guestName: booking.guestName,
        deviceId: getDeviceId(),
        notes: booking.notes || undefined,
        problemDescription: booking.problemDescription,
      };
      const appt = user
        ? await api<any>('/appointments', { method: 'POST', body: JSON.stringify(payload) })
        : await api<any>('/appointments/guest', {
            method: 'POST',
            body: JSON.stringify(payload),
            auth: false,
          });
      cacheAppointment(appt);
      booking.reset();
      router.push(`/diagnostic/paiement/${appt.reference}`);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <BookingSteps current={3} />
      <h1 className="display text-3xl text-navy">Vos infos & confirmation</h1>
      <p className="text-sm text-muted">Pas besoin de créer un compte. Ce téléphone gardera votre rendez-vous sur cet appareil.</p>

      {!user && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom complet">
            <Input value={booking.guestName} onChange={(e) => booking.set({ guestName: e.target.value })} />
          </Field>
          <Field label="Téléphone">
            <Input type="tel" value={booking.contactPhone} onChange={(e) => booking.set({ contactPhone: e.target.value })} />
          </Field>
        </div>
      )}

      {vehicles.length > 0 && (
        <Field label="Véhicule enregistré">
          <Select
            value={booking.vehicleId ?? ''}
            onChange={(e) => booking.set({ vehicleId: e.target.value || null })}
          >
            <option value="">Nouveau véhicule</option>
            {vehicles.map((x) => (
              <option key={x.id} value={x.id}>
                {x.brand} {x.model} ({x.year})
              </option>
            ))}
          </Select>
        </Field>
      )}
      {!booking.vehicleId && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Marque">
            <Input value={v.brand} onChange={(e) => booking.set({ vehicle: { ...v, brand: e.target.value } })} />
          </Field>
          <Field label="Modèle">
            <Input value={v.model} onChange={(e) => booking.set({ vehicle: { ...v, model: e.target.value } })} />
          </Field>
          <Field label="Année">
            <Input inputMode="numeric" value={v.year} onChange={(e) => booking.set({ vehicle: { ...v, year: e.target.value } })} />
          </Field>
          <Field label="Motorisation">
            <Input value={v.engine} onChange={(e) => booking.set({ vehicle: { ...v, engine: e.target.value } })} />
          </Field>
        </div>
      )}
      <Field label="Quel est le problème ?">
        <Textarea
          placeholder="Voyant moteur, démarrage difficile, bruit…"
          value={booking.problemDescription}
          onChange={(e) => booking.set({ problemDescription: e.target.value })}
        />
      </Field>

      <div className="rounded-2xl border border-line bg-white p-4 text-sm">
        <p className="mono text-xs uppercase tracking-wider text-muted">Récapitulatif</p>
        <p className="mt-2">{booking.interventionType === 'HOME' ? 'À domicile' : 'Au garage'}</p>
        <p className="text-lg font-semibold">{booking.price ? formatCfa(booking.price) : '—'}</p>
      </div>

      <Button className="w-full" disabled={busy} onClick={confirm}>
        {busy ? 'Envoi…' : 'Valider et payer'}
      </Button>
    </div>
  );
}
