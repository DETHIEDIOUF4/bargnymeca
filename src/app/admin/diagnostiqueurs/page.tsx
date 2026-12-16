'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const empty = {
  firstName: '',
  lastName: '',
  phone: '',
  password: '',
  biography: '',
  experienceYears: '0',
  skills: '',
  garageId: '',
};

export default function DiagAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [garages, setGarages] = useState<any[]>([]);
  const [form, setForm] = useState(empty);
  const load = () => api<any[]>('/admin/diagnosticians').then(setItems);
  useEffect(() => {
    load();
    api<any[]>('/garages', { auth: false }).then(setGarages);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h1 className="display text-3xl">Diagnostiqueurs</h1>
        <div className="mt-4 space-y-3">
          {items.map((d) => (
            <div key={d.id} className="rounded-3xl bg-white p-4 ring-1 ring-line">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {d.user?.firstName} {d.user?.lastName}
                  </p>
                  <p className="text-sm text-muted">{d.user?.phone}</p>
                  <p className="text-xs text-muted">{d.skills?.join(', ') || '—'}</p>
                </div>
                <Badge tone={d.status === 'ACTIVE' ? 'ok' : 'warn'}>{d.status}</Badge>
              </div>
              <Button
                variant="ghost"
                className="mt-3"
                onClick={async () => {
                  await api(`/admin/diagnosticians/${d.id}/status`, {
                    method: 'PATCH',
                    body: JSON.stringify({ status: d.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }),
                  });
                  load();
                }}
              >
                {d.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      <form
        className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api('/admin/diagnosticians', {
              method: 'POST',
              body: JSON.stringify({
                firstName: form.firstName,
                lastName: form.lastName,
                phone: form.phone,
                password: form.password,
                biography: form.biography || undefined,
                experienceYears: Number(form.experienceYears) || 0,
                skills: form.skills
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                garageIds: form.garageId ? [form.garageId] : [],
              }),
            });
            toast.success('Diagnostiqueur ajouté');
            setForm(empty);
            load();
          } catch (err: any) {
            toast.error(err.message);
          }
        }}
      >
        <p className="font-semibold">Ajouter un diagnostiqueur</p>
        <Field label="Prénom">
          <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
        </Field>
        <Field label="Nom">
          <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
        </Field>
        <Field label="Téléphone (connexion)">
          <Input
            type="tel"
            placeholder="77 XXX XX XX"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
        </Field>
        <Field label="Mot de passe">
          <Input
            type="password"
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </Field>
        <Field label="Garage associé">
          <Select value={form.garageId} onChange={(e) => setForm({ ...form, garageId: e.target.value })}>
            <option value="">Aucun</option>
            {garages.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Années d’expérience">
          <Input
            type="number"
            value={form.experienceYears}
            onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
          />
        </Field>
        <Field label="Compétences (séparées par des virgules)">
          <Input
            placeholder="OBD, Moteur, Avant-achat"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
          />
        </Field>
        <Field label="Biographie">
          <Textarea value={form.biography} onChange={(e) => setForm({ ...form, biography: e.target.value })} />
        </Field>
        <Button className="w-full" type="submit">
          Enregistrer
        </Button>
      </form>
    </div>
  );
}
