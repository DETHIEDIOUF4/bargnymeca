'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { toast } from 'sonner';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await register(form);
      toast.success('Compte créé');
      router.push('/mon-compte');
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-4 px-4 py-12">
      <h1 className="display text-4xl text-navy">Créer un compte</h1>
      <Field label="Prénom">
        <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
      </Field>
      <Field label="Nom">
        <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
      </Field>
      <Field label="Téléphone">
        <Input
          type="tel"
          inputMode="tel"
          placeholder="77 XXX XX XX"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />
      </Field>
      <Field label="Mot de passe (8 caractères min.)">
        <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      </Field>
      <Button className="w-full" type="submit">
        S’inscrire
      </Button>
    </form>
  );
}
