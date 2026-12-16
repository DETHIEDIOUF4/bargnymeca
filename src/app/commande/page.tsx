'use client';

import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [deliveryType, setDeliveryType] = useState('PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/connexion');
  }, [user, loading]);

  if (loading || !user) return <PageLoader />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const order = await api<any>('/orders', {
        method: 'POST',
        body: JSON.stringify({ deliveryType, deliveryAddress, comment }),
      });
      toast.success(`Commande ${order.reference} créée`);
      router.push(`/mon-compte/commandes/${order.id}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <h1 className="display text-4xl text-navy">Validation</h1>
      <p className="text-sm text-muted">Livraison possible partout au Sénégal. Le diagnostic, lui, reste limité à nos zones.</p>
      <Field label="Mode">
        <Select value={deliveryType} onChange={(e) => setDeliveryType(e.target.value)}>
          <option value="PICKUP">Retrait au garage</option>
          <option value="DELIVERY">Livraison au Sénégal (+ 2 000 FCFA)</option>
        </Select>
      </Field>
      {deliveryType === 'DELIVERY' && (
        <Field label="Adresse de livraison (ville, quartier, indications)">
          <Input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required />
        </Field>
      )}
      <Field label="Commentaire">
        <Textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      </Field>
      <Button className="w-full" type="submit">
        Confirmer
      </Button>
    </form>
  );
}
