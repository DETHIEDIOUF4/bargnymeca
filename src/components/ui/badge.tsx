import { cn } from '@/lib/cn';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'ok' | 'warn' | 'bad' | 'amber';
}) {
  const map = {
    neutral: 'bg-sand text-navy',
    ok: 'bg-emerald-100 text-emerald-800',
    warn: 'bg-amber-100 text-amber-900',
    bad: 'bg-red-100 text-red-800',
    amber: 'bg-amber/20 text-navy',
  };
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', map[tone])}>
      {children}
    </span>
  );
}

export function statusTone(status: string): 'ok' | 'warn' | 'bad' | 'neutral' | 'amber' {
  if (['CONFIRMED', 'VERIFIED', 'PAID', 'DELIVERED', 'COMPLETED', 'READY'].includes(status)) return 'ok';
  if (['REJECTED', 'CANCELLED', 'OUT_OF_STOCK'].includes(status)) return 'bad';
  if (['PENDING_PAYMENT', 'DECLARED', 'AWAITING_VALIDATION', 'QUOTE_SENT', 'AWAITING_PAYMENT'].includes(status))
    return 'warn';
  return 'amber';
}
