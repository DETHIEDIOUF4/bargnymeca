'use client';

import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatCfa } from '@/lib/format';
import { mediaUrl, thumb } from '@/lib/media';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [p, setP] = useState<any>(null);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    api<any>(`/products/${slug}`, { auth: false }).then(setP).catch(() => setP(null));
  }, [slug]);

  if (!p) return <PageLoader />;

  async function add() {
    if (!user) {
      router.push('/connexion');
      return;
    }
    try {
      await api('/cart/items', { method: 'POST', body: JSON.stringify({ productId: p.id, quantity: 1 }) });
      toast.success('Ajouté au panier');
      router.push('/panier');
    } catch (e: any) {
      toast.error(e.message);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
      <div className="space-y-3">
        <div
          className="min-h-72 rounded-3xl bg-sand bg-cover bg-center"
          style={{ backgroundImage: `url(${thumb(p.images?.[0]?.imageUrl, 900)})` }}
        />
        {p.images?.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {p.images.map((img: { id: string; imageUrl: string }) => (
              <div
                key={img.id}
                className="h-16 w-16 shrink-0 rounded-xl bg-sand bg-cover bg-center"
                style={{ backgroundImage: `url(${mediaUrl(img.imageUrl)})` }}
              />
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-muted">{p.brand} · {p.reference}</p>
        <h1 className="display mt-1 text-4xl text-navy">{p.name}</h1>
        <div className="mt-3">
          <Badge tone={p.availabilityType === 'IN_STOCK' ? 'ok' : 'warn'}>
            {p.availabilityType === 'IN_STOCK' ? `En stock (${p.stockQuantity})` : 'Sur commande'}
          </Badge>
        </div>
        <p className="mt-4 text-2xl font-bold">{formatCfa(p.sellingPrice)}</p>
        <p className="mt-4 text-muted">{p.description}</p>
        {p.compatibilities?.length > 0 && (
          <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-line">
            <p className="font-semibold">Compatibilités</p>
            <ul className="mt-2 text-sm text-muted">
              {p.compatibilities.map((c: any) => (
                <li key={c.id}>
                  {c.brand} {c.model} ({c.yearFrom}–{c.yearTo})
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={add} className="flex-1">
            Ajouter au panier
          </Button>
          <Button variant="ghost" className="flex-1" onClick={add}>
            Demander un devis
          </Button>
        </div>
      </div>
    </div>
  );
}
