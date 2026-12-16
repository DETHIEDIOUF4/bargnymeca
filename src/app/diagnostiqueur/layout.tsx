'use client';

import { DashboardShell } from '@/components/layout/dashboard';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell
      roles={['DIAGNOSTICIAN', 'ADMIN', 'SUPER_ADMIN']}
      links={[
        { href: '/diagnostiqueur', label: 'Tableau de bord' },
        { href: '/diagnostiqueur/planning', label: 'Planning' },
        { href: '/diagnostiqueur/interventions', label: 'Interventions' },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
