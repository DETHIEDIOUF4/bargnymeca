'use client';

import { cn } from '@/lib/cn';
import { subscribeLoading } from '@/lib/loading-bus';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-amber',
        className,
      )}
      aria-hidden
    />
  );
}

export function PageLoader({ label = 'Chargement…' }: { label?: string }) {
  const show = useDelayed(true, 280);
  if (!show) return <div className="min-h-[40vh]" aria-busy />;
  return (
    <div className="grid min-h-[40vh] place-items-center px-4" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <Spinner />
        <p className="text-sm text-muted">{label}</p>
      </div>
    </div>
  );
}

export function SlowLoadBar() {
  const pathname = usePathname();
  const [pending, setPending] = useState(0);
  const [routeBusy, setRouteBusy] = useState(false);
  const busy = pending > 0 || routeBusy;
  const showBar = useDelayed(busy, 250);
  const showOverlay = useDelayed(busy, 800);

  useEffect(() => subscribeLoading(setPending), []);

  useEffect(() => {
    setRouteBusy(true);
    const t = window.setTimeout(() => setRouteBusy(false), 450);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!showBar && !showOverlay) return null;

  return (
    <>
      {showBar && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-1 overflow-hidden bg-amber/15">
          <div className="loadbar h-full w-1/3 rounded-full bg-amber" />
        </div>
      )}
      {showOverlay && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-[90] flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full bg-navy/90 px-3 py-1.5 text-xs font-medium text-white shadow-card">
            <Spinner className="h-3.5 w-3.5 border-white/30 border-t-amber" />
            Chargement…
          </div>
        </div>
      )}
    </>
  );
}

function useDelayed(active: boolean, ms: number) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!active) {
      setShow(false);
      return;
    }
    const t = window.setTimeout(() => setShow(true), ms);
    return () => window.clearTimeout(t);
  }, [active, ms]);
  return show;
}
