'use client';

import { PageLoader } from '@/components/ui/loader';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { Logo } from './shell';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function DashboardShell({
  children,
  links,
  roles,
}: {
  children: React.ReactNode;
  links: { href: string; label: string }[];
  roles: string[];
}) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || !roles.includes(user.role))) router.push('/connexion');
  }, [user, loading, roles, router]);

  if (!user) return <PageLoader label="Ouverture de l’espace…" />;

  return (
    <div className="min-h-screen bg-sand md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-navy p-4 text-white md:min-h-screen md:border-b-0 md:border-r md:border-white/10">
        <Logo light />
        <nav className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'rounded-xl px-3 py-2 text-sm',
                pathname === l.href ? 'bg-amber text-white font-semibold' : 'text-white/80 hover:bg-white/10',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button onClick={() => logout()} className="mt-6 text-sm text-white/60">
          Déconnexion
        </button>
      </aside>
      <div className="p-4 md:p-8">{children}</div>
    </div>
  );
}
