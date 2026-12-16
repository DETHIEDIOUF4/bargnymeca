'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function VehiclesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ brand: '', model: '', year: '', engine: '' });
  const load = () => api<any[]>('/vehicles').then(setItems);
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <h1 className="display text-3xl text-navy">Mes véhicules</h1>
      {items.map((v) => (
        <div key={v.id} className="rounded-2xl bg-white p-4 ring-1 ring-line">
          {v.brand} {v.model} ({v.year}) {v.registration ?? ''}
        </div>
      ))}
      <form
        className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line"
        onSubmit={async (e) => {
          e.preventDefault();
          await api('/vehicles', {
            method: 'POST',
            body: JSON.stringify({ ...form, year: Number(form.year) }),
          });
          setForm({ brand: '', model: '', year: '', engine: '' });
          load();
        }}
      >
        <p className="font-semibold">Ajouter</p>
        <Field label="Marque"><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required /></Field>
        <Field label="Modèle"><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required /></Field>
        <Field label="Année"><Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></Field>
        <Field label="Moteur"><Input value={form.engine} onChange={(e) => setForm({ ...form, engine: e.target.value })} /></Field>
        <Button type="submit" className="w-full">Enregistrer</Button>
      </form>
    </div>
  );
}
