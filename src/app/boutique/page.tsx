'use client';

import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/ui/loader';
import { Input, Select } from '@/components/ui/field';
import { api } from '@/lib/api';
import { formatCfa } from '@/lib/format';
import { thumb } from '@/lib/media';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function BoutiquePage() {
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [cats, setCats] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<any[]>('/categories', { auth: false }).then(setCats).catch(() => setCats([]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), q ? 280 : 0);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQ) params.set('q', debouncedQ);
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    params.set('limit', '48');
    setLoading(true);
    api<{ data: any[] }>(`/products?${params}`, { auth: false })
      .then((r) => setProducts(r.data ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [debouncedQ, category, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="display text-4xl text-navy">Boutique</h1>
      <p className="mt-2 text-muted">Pièces détachées pour tout le Sénégal — retrait ou livraison.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Input placeholder="Rechercher une pièce…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {cats.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Tri : récents</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
          <option value="stock">Disponibilité</option>
        </Select>
      </div>
      {loading && products.length === 0 ? (
        <PageLoader label="Chargement du catalogue…" />
      ) : (
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-sand" />
          ))}
        {!loading &&
          products.map((p) => (
            <Link key={p.id} href={`/boutique/produit/${p.slug}`} className="rounded-3xl bg-white p-3 ring-1 ring-line">
              <div
                className="h-32 rounded-2xl bg-sand bg-cover bg-center"
                style={{ backgroundImage: `url(${thumb(p.images?.[0]?.imageUrl, 400)})` }}
              />
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-muted">{p.brand}</p>
                <Badge tone={p.availabilityType === 'IN_STOCK' ? 'ok' : p.availabilityType === 'ON_ORDER' ? 'warn' : 'bad'}>
                  {p.availabilityType === 'IN_STOCK' ? 'Stock' : p.availabilityType === 'ON_ORDER' ? 'Commande' : 'Rupture'}
                </Badge>
              </div>
              <p className="mt-1 line-clamp-2 text-sm font-semibold text-navy">{p.name}</p>
              <p className="mt-1 font-bold">{formatCfa(p.sellingPrice)}</p>
            </Link>
          ))}
      </div>
      )}
    </div>
  );
}
