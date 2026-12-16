'use client';

import { SlowLoadBar } from '@/components/ui/loader';
import { useAuth } from '@/lib/auth';
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_TEL, CONTACT_WHATSAPP } from '@/lib/contact';
import { cn } from '@/lib/cn';
import { getDeviceId } from '@/lib/device';
import {
  CalendarDays,
  Car,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const publicLinks = [
  { href: '/', label: 'Accueil' },
  { href: '/services', label: 'Services' },
  { href: '/zones', label: 'Zones diagnostic' },
  { href: '/boutique', label: 'Boutique' },
  { href: '/rendez-vous', label: 'Mes RDV' },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Image
        src="/logo.png"
        alt="BARGNY MECA"
        width={40}
        height={40}
        className="h-10 w-10 rounded-xl"
        priority
      />
      <span className={cn('leading-tight', light ? 'text-white' : 'text-navy')}>
        <span className="display block text-lg font-semibold tracking-tight">BARGNY MECA</span>
        <span className={cn('text-[11px] uppercase tracking-[0.18em]', light ? 'text-white/70' : 'text-muted')}>
          Diagnostic & pièces
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const accountHref =
    user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? '/admin'
      : user?.role === 'DIAGNOSTICIAN'
        ? '/diagnostiqueur'
        : '/mon-compte';

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          {publicLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'text-sm font-medium',
                pathname === l.href ? 'text-navy' : 'text-muted hover:text-navy',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href={accountHref} className="rounded-xl bg-sand px-4 py-2 text-sm font-semibold text-navy">
                Mon espace
              </Link>
              <button onClick={() => logout()} className="rounded-2xl p-2 text-muted hover:text-navy">
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link href="/connexion" className="text-sm font-semibold text-navy">
                Connexion
              </Link>
              <Link href="/diagnostic" className="rounded-xl bg-amber px-4 py-2 text-sm font-semibold text-white">
                Réserver
              </Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="space-y-2 border-t border-line px-4 py-4 md:hidden">
          {publicLinks.map((l) => (
            <Link key={l.href} href={l.href} className="block py-2 font-medium" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <Link href={user ? accountHref : '/connexion'} className="block py-2 font-semibold" onClick={() => setOpen(false)}>
            {user ? 'Mon espace' : 'Connexion'}
          </Link>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm text-white/70">
            Diagnostic à domicile ou au garage sur nos zones d’intervention. Boutique de pièces et commandes ouvertes
            à tout le Sénégal.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Liens</p>
          <div className="mt-3 space-y-2 text-sm text-white/70">
            <Link className="block" href="/services">Nos services</Link>
            <Link className="block" href="/zones">Zones d’intervention</Link>
            <Link className="block" href="/boutique">Boutique</Link>
            <Link className="block" href="/diagnostic">Réserver</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Contact</p>
          <p className="mt-3 text-sm text-white/70">Sénégal</p>
          <a className="block text-sm text-white/70 hover:text-white" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          <a className="block text-sm text-white/70 hover:text-white" href={CONTACT_TEL}>
            {CONTACT_PHONE_DISPLAY}
          </a>
          <a className="block text-sm text-amber hover:text-white" href={CONTACT_WHATSAPP} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} BARGNY MECA ·{' '}
        <a
          href="https://dioufdethie.netlify.app/"
          target="_blank"
          rel="noreferrer"
          className="text-white/70 underline-offset-2 hover:text-amber hover:underline"
        >
          DDeV
        </a>
      </p>
    </footer>
  );
}

export function MobileNav() {
  const { user } = useAuth();
  const pathname = usePathname();
  const items = [
    { href: '/', icon: Home, label: 'Accueil' },
    { href: '/diagnostic', icon: Car, label: 'Diagnostic' },
    { href: '/boutique', icon: ShoppingBag, label: 'Pièces' },
    user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? { href: '/admin', icon: LayoutDashboard, label: 'Admin' }
      : user?.role === 'DIAGNOSTICIAN'
        ? { href: '/diagnostiqueur', icon: CalendarDays, label: 'Agenda' }
        : { href: '/rendez-vous', icon: CalendarDays, label: 'Mes RDV' },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-2 py-2 backdrop-blur md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium',
                active ? 'text-navy' : 'text-muted',
              )}
            >
              <item.icon className={cn('h-5 w-5', active && 'text-amber-2')} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    getDeviceId();
  }, []);
  const slim = pathname.startsWith('/admin') || pathname.startsWith('/diagnostiqueur');
  const booking = pathname.startsWith('/diagnostic');
  return (
    <div className="min-h-screen">
      <SlowLoadBar />
      {!slim && <Header />}
      <main className={cn(!slim && 'safe-bottom')}>{children}</main>
      {!slim && !booking && <Footer />}
      {!slim && <MobileNav />}
    </div>
  );
}
