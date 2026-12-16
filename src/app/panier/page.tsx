'use client';

import { Button, ButtonLink } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatCfa } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function CartPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);

  const load = () => api<any>('/cart').then(setCart);

  useEffect(() => {
    if (!loading && !user) router.push('/connexion');
    if (user) load();
  }, [user, loading]);

  if (!cart) return <PageLoader />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="display text-4xl text-navy">Panier</h1>
      <div className="mt-6 space-y-3">
        {cart.items?.length ? (
          cart.items.map((item: any) => (
            <div key={item.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 ring-1 ring-line">
              <div className="h-16 w-16 rounded-2xl bg-sand bg-cover bg-center" style={{ backgroundImage: `url(${mediaUrl(item.product.images?.[0]?.imageUrl)})` }} />
              <div className="flex-1">
                <p className="font-semibold">{item.product.name}</p>
                <p className="text-sm text-muted">{formatCfa(item.product.sellingPrice)}</p>
              </div>
              <input
                type="number"
                min={1}
                className="w-16 rounded-xl border border-line px-2 py-2"
                defaultValue={item.quantity}
                onBlur={async (e) => {
                  await api(`/cart/items/${item.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ quantity: Number(e.target.value) }),
                  });
                  load();
                }}
              />
              <button
                className="text-sm text-red-700"
                onClick={async () => {
                  await api(`/cart/items/${item.id}`, { method: 'DELETE' });
                  load();
                }}
              >
                Retirer
              </button>
            </div>
          ))
        ) : (
          <p className="text-muted">Votre panier est vide.</p>
        )}
      </div>
      <div className="mt-6 flex items-center justify-between rounded-3xl bg-navy p-5 text-white">
        <span>Sous-total</span>
        <span className="text-xl font-bold">{formatCfa(cart.subtotal ?? 0)}</span>
      </div>
      <ButtonLink href="/commande" className="mt-4 w-full" variant="primary">
        Valider la commande
      </ButtonLink>
    </div>
  );
}
