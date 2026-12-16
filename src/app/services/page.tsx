import { ButtonLink } from '@/components/ui/button';
import { formatCfa } from '@/lib/format';
import { IMAGES, SERVICE_FALLBACK, thumb } from '@/lib/media';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export default async function ServicesPage() {
  let services: any[] = [];
  try {
    const res = await fetch(`${API}/diagnostic-services`, { next: { revalidate: 60 } });
    services = await res.json();
  } catch {
    services = [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">Nos services</p>
      <h1 className="display mt-2 text-4xl text-navy">Diagnostics automobiles</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Chaque prestation indique une durée et un tarif « à partir de », selon la zone et le lieu d’intervention.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {services.map((s) => {
          const min = s.prices?.length ? Math.min(...s.prices.map((p: any) => p.price)) : null;
          return (
            <article key={s.id} className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
              <div
                className="h-48 bg-navy bg-cover bg-center"
                style={{ backgroundImage: `url(${thumb(s.imageUrl || SERVICE_FALLBACK[s.slug] || IMAGES.tools, 800)})` }}
              />
              <div className="p-5">
                <h2 className="text-xl font-semibold text-navy">{s.name}</h2>
                <p className="mt-2 text-sm text-muted">{s.description}</p>
                <p className="mt-4 text-sm font-semibold">
                  {s.durationMinutes} min · {min ? `À partir de ${formatCfa(min)}` : 'Tarif sur devis'}
                </p>
                <ButtonLink href="/diagnostic" className="mt-4 w-full sm:w-auto">Réserver</ButtonLink>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
