'use client';

import { PageLoader } from '@/components/ui/loader';
import { api } from '@/lib/api';
import { formatCfa } from '@/lib/format';
import { useEffect, useState } from 'react';

export default function AdminHome() {
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    api('/admin/dashboard').then(setD).catch(() => setD({}));
  }, []);
  if (!d) return <PageLoader label="Chargement du tableau de bord…" />;
  const cards = [
    ['Clients', d.customers],
    ['Diagnostiqueurs', d.activeDiagnosticians],
    ['RDV du jour', d.todayAppointments],
    ['Attente paiement', d.pendingPaymentAppointments],
    ['Paiements à vérifier', d.paymentsToVerify],
    ['À valider', d.appointmentsToValidate],
    ['Confirmés', d.confirmedAppointments],
    ['Commandes en cours', d.pendingOrders],
    ['CA diagnostics', formatCfa(d.diagnosticRevenue)],
    ['CA pièces', formatCfa(d.partsRevenue)],
    ['Ruptures / stock bas', d.lowStockProducts],
  ];
  return (
    <div>
      <h1 className="display text-3xl">Pilotage</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([k, v]) => (
          <div key={k as string} className="rounded-3xl bg-white p-4 ring-1 ring-line">
            <p className="text-xs uppercase tracking-wide text-muted">{k}</p>
            <p className="mt-2 text-2xl font-bold text-navy">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
