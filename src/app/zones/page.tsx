import { formatCfa } from '@/lib/format';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export default async function ZonesPage() {
  let zones: any[] = [];
  let prices: any[] = [];
  try {
    const [z, p] = await Promise.all([
      fetch(`${API}/zones`, { next: { revalidate: 30 } }).then((r) => r.json()),
      fetch(`${API}/pricing`, { next: { revalidate: 30 } }).then((r) => r.json()),
    ]);
    zones = z;
    prices = Array.isArray(p) ? p : [];
  } catch {
    zones = [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="display text-4xl text-navy">Zones de diagnostic</h1>
      <p className="mt-3 text-muted">
        Tarifs du diagnostic à domicile ou au garage. La boutique n’est pas limitée à ces communes.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {zones.map((z) => (
          <section key={z.id} className="rounded-3xl bg-white p-5 ring-1 ring-line">
            <h2 className="text-xl font-semibold text-navy">{z.name}</h2>
            <p className="text-sm text-muted">{z.description}</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted">
                    <th className="py-2">Service</th>
                    <th>Type</th>
                    <th className="text-right">Tarif</th>
                  </tr>
                </thead>
                <tbody>
                  {prices
                    .filter((x) => x.zoneId === z.id || x.zone?.id === z.id)
                    .map((x) => (
                      <tr key={x.id} className="border-t border-line">
                        <td className="py-2">{x.service?.name}</td>
                        <td>{x.interventionType === 'HOME' ? 'Domicile' : 'Garage'}</td>
                        <td className="text-right font-semibold">{formatCfa(x.price)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
