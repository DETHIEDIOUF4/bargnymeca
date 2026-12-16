'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, refreshMe, logout } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', address: '', city: '', neighborhood: '' });
  useEffect(() => {
    api<any>('/users/me').then((u) =>
      setForm({
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        address: u.customerProfile?.address ?? '',
        city: u.customerProfile?.city ?? '',
        neighborhood: u.customerProfile?.neighborhood ?? '',
      }),
    );
  }, []);
  return (
    <form
      className="mx-auto max-w-xl space-y-3 px-4 py-8"
      onSubmit={async (e) => {
        e.preventDefault();
        await api('/users/me', { method: 'PATCH', body: JSON.stringify(form) });
        await refreshMe();
        toast.success('Profil mis à jour');
      }}
    >
      <h1 className="display text-3xl text-navy">Profil</h1>
      <Field label="Prénom"><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></Field>
      <Field label="Nom"><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></Field>
      <Field label="Téléphone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
      <Field label="Adresse"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
      <Field label="Ville"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
      <Field label="Quartier"><Input value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} /></Field>
      <Button className="w-full" type="submit">Enregistrer</Button>
      <Button type="button" variant="ghost" className="w-full" onClick={() => logout()}>Déconnexion</Button>
      <p className="text-sm text-muted">{user?.email}</p>
    </form>
  );
}
