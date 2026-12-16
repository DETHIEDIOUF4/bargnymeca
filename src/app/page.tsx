import { ButtonLink } from '@/components/ui/button';
import { formatCfa } from '@/lib/format';
import { IMAGES, SERVICE_FALLBACK, thumb } from '@/lib/media';
import { ArrowRight, CheckCircle2, MapPin, Shield, Smartphone } from 'lucide-react';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    return res.json();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [services, zones, products] = await Promise.all([
    getJson<any[]>('/diagnostic-services', []),
    getJson<any[]>('/zones', []),
    getJson<{ data: any[] }>('/products?limit=4', { data: [] }),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          className="absolute inset-0 opacity-35"
          style={{ backgroundImage: `url(${IMAGES.hero})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
        <div className="mesh absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="mono text-xs uppercase tracking-[0.28em] text-amber">Diagnostic · Pièces · Mobile</p>
          <h1 className="display mt-4 max-w-2xl text-4xl leading-[1.1] text-white md:text-6xl">
            Un atelier clair, un rendez-vous en 4 étapes.
          </h1>
          <p className="mt-4 max-w-lg text-base text-white/75 md:text-lg">
            Pièces partout au Sénégal. Diagnostic à domicile ou au garage sur nos zones. Suivi sur mobile.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/diagnostic" className="h-12">
              Prendre rendez-vous <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/boutique" variant="ghost" className="h-12 border-white/20 bg-white/10 text-white hover:bg-white/20">
              Catalogue pièces
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-3 px-4 py-8 md:grid-cols-3">
        {[
          { n: '01', icon: MapPin, title: 'Lieu + tarif', text: 'Domicile ou garage. Le prix se calcule tout de suite.' },
          { n: '02', icon: Smartphone, title: 'Créneau', text: 'Jour, heure, un tap. Pas de va-et-vient inutile.' },
          { n: '03', icon: Shield, title: 'Paiement', text: 'Vous payez, l’équipe vérifie, le rendez-vous est confirmé.' },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
            <p className="mono text-xs text-amber-2">{item.n}</p>
            <item.icon className="mt-2 h-5 w-5 text-navy" />
            <h3 className="mt-2 font-semibold text-navy">{item.title}</h3>
            <p className="mt-1 text-sm text-muted">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="mono text-xs uppercase tracking-[0.2em] text-muted">Atelier</p>
            <h2 className="display text-3xl text-navy">Diagnostics</h2>
          </div>
          <Link href="/services" className="text-sm font-semibold text-amber-2">Tous les services</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 3).map((s) => {
            const min = s.prices?.length ? Math.min(...s.prices.map((p: any) => p.price)) : null;
            const img = thumb(s.imageUrl || SERVICE_FALLBACK[s.slug] || IMAGES.tools, 640);
            return (
              <Link key={s.id} href="/diagnostic" className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
                <div className="h-40 bg-navy-2 bg-cover bg-center" style={{ backgroundImage: `url(${img})` }} />
                <div className="p-4">
                  <h3 className="font-semibold text-navy">{s.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{s.description}</p>
                  <p className="mt-3 text-sm font-semibold text-amber-2">
                    {min ? `Dès ${formatCfa(min)}` : 'Selon zone'} · {s.durationMinutes} min
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="mono text-xs uppercase tracking-[0.2em] text-muted">Stock</p>
            <h2 className="display text-3xl text-navy">Pièces</h2>
          </div>
          <Link href="/boutique" className="text-sm font-semibold text-amber-2">Boutique</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {(products.data ?? []).map((p) => (
            <Link key={p.id} href={`/boutique/produit/${p.slug}`} className="rounded-2xl bg-white p-3 shadow-card ring-1 ring-line">
              <div
                className="h-28 rounded-xl bg-sand bg-cover bg-center"
                style={{ backgroundImage: `url(${thumb(p.images?.[0]?.imageUrl, 400)})` }}
              />
              <p className="mt-2 text-xs text-muted">{p.brand}</p>
              <p className="line-clamp-2 text-sm font-semibold text-navy">{p.name}</p>
              <p className="mt-1 text-sm font-bold">{formatCfa(p.sellingPrice)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10">
        <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line md:p-8">
          <h2 className="display text-3xl text-navy">Zones de diagnostic</h2>
          <p className="mt-2 text-sm text-muted">
            Uniquement pour le diagnostic. La boutique reste ouverte partout au Sénégal.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {zones.map((z) => (
              <div key={z.id} className="rounded-xl bg-sand p-4">
                <MapPin className="h-4 w-4 text-amber-2" />
                <p className="mt-2 font-semibold text-navy">{z.name}</p>
                <p className="text-sm text-muted">{z.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex items-center gap-2 text-sm text-muted">
          <CheckCircle2 className="h-4 w-4 text-ok" />
          Un rendez-vous n’est confirmé qu’après vérification du paiement.
        </div>
      </section>
    </div>
  );
}
