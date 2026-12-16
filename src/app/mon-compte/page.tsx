'use client';

import { ButtonLink } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/loader';
import { useAuth } from '@/lib/auth';
import { CalendarDays, Car, Package, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AccountHome() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user) router.push('/connexion');
  }, [user, loading]);
  if (!user) return <PageLoader />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="display text-3xl text-navy">Bonjour {user.firstName}</h1>
      <p className="text-muted">{user.email}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          { href: '/mon-compte/rendez-vous', icon: CalendarDays, label: 'Mes rendez-vous' },
          { href: '/mon-compte/vehicules', icon: Car, label: 'Mes véhicules' },
          { href: '/mon-compte/commandes', icon: Package, label: 'Mes commandes' },
          { href: '/mon-compte/profil', icon: UserRound, label: 'Mon profil' },
        ].map((x) => (
          <ButtonLink key={x.href} href={x.href} variant="ghost" className="h-20 justify-start gap-3">
            <x.icon /> {x.label}
          </ButtonLink>
        ))}
      </div>
    </div>
  );
}
