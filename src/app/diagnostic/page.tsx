import { ServicePicker } from '@/app/diagnostic/service-picker';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

async function loadServices() {
  try {
    const res = await fetch(`${API}/diagnostic-services`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function DiagnosticServicePage() {
  const services = await loadServices();
  return <ServicePicker services={services} />;
}
