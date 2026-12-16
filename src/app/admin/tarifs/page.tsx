'use client';

import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa } from '@/lib/format';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function TarifsPage() {
  const [zones, setZones] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [form, setForm] = useState({ zoneId: '', serviceId: '', interventionType: 'HOME', price: '' });
  const load = () => {
    api<any[]>('/zones', { auth: false }).then(setZones);
    api<any[]>('/diagnostic-services', { auth: false }).then(setServices);
    api<any[]>('/pricing', { auth: false }).then((p) => setPrices(Array.isArray(p) ? p : []));
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h1 className="display text-3xl">Tarifs</h1>
        <div className="mt-4 overflow-x-auto rounded-3xl bg-white p-3 ring-1 ring-line">
          <table className="w-full text-sm">
            <tbody>
              {prices.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="py-2">{p.zone?.name}</td>
                  <td>{p.service?.name}</td>
                  <td>{p.interventionType}</td>
                  <td className="text-right font-semibold">{formatCfa(p.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <form
        className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line"
        onSubmit={async (e) => {
          e.preventDefault();
          await api('/admin/pricing', {
            method: 'POST',
            body: JSON.stringify({ ...form, price: Number(form.price) }),
          });
          toast.success('Tarif ajouté');
          load();
        }}
      >
        <p className="font-semibold">Nouveau tarif</p>
        <Field label="Zone">
          <Select value={form.zoneId} onChange={(e) => setForm({ ...form, zoneId: e.target.value })}>
            <option value="">Choisir</option>
            {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </Select>
        </Field>
        <Field label="Service">
          <Select value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
            <option value="">Choisir</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Type">
          <Select value={form.interventionType} onChange={(e) => setForm({ ...form, interventionType: e.target.value })}>
            <option value="HOME">Domicile</option>
            <option value="GARAGE">Garage</option>
          </Select>
        </Field>
        <Field label="Prix FCFA">
          <Input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </Field>
        <Button className="w-full" type="submit">Enregistrer</Button>
      </form>
    </div>
  );
}
