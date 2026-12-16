'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { toast } from 'sonner';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(phone, password);
      toast.success('Connexion réussie');
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' || user.role === 'STOCK_MANAGER') {
        void api('/admin/dashboard').catch(() => undefined);
        router.push('/admin');
      } else if (user.role === 'DIAGNOSTICIAN') router.push('/diagnostiqueur');
      else router.push('/mon-compte');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-4 px-4 py-12">
      <p className="mono text-xs uppercase tracking-[0.2em] text-amber-2">Espace client</p>
      <h1 className="display text-4xl text-navy">Connexion</h1>
      <p className="text-sm text-muted">Entrez votre numéro de téléphone et votre mot de passe.</p>
      <Field label="Téléphone">
        <Input
          type="tel"
          inputMode="tel"
          placeholder="77 XXX XX XX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </Field>
      <Field label="Mot de passe">
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </Field>
      <Button className="w-full" type="submit" disabled={busy}>
        {busy ? 'Connexion…' : 'Se connecter'}
      </Button>
      <p className="text-center text-sm text-muted">
        Pas encore de compte ?{' '}
        <Link href="/inscription" className="font-semibold text-amber-2">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}
