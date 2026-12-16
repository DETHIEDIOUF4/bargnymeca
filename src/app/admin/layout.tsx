'use client';

import { DashboardShell } from '@/components/layout/dashboard';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      roles={['ADMIN', 'SUPER_ADMIN', 'STOCK_MANAGER']}
      links={[
        { href: '/admin', label: 'Tableau de bord' },
        { href: '/admin/rendez-vous', label: 'Rendez-vous' },
        { href: '/admin/paiements', label: 'Paiements' },
        { href: '/admin/commandes', label: 'Commandes' },
        { href: '/admin/produits', label: 'Produits' },
        { href: '/admin/tarifs', label: 'Zones & tarifs' },
        { href: '/admin/diagnostiqueurs', label: 'Diagnostiqueurs' },
        { href: '/admin/utilisateurs', label: 'Utilisateurs' },
        { href: '/admin/journaux', label: 'Journaux' },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
