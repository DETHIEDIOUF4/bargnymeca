'use client';

import { cn } from '@/lib/cn';
import { ReactNode } from 'react';

export function Dialog({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-navy/50 backdrop-blur-sm"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className={cn('relative w-full max-w-md rounded-2xl bg-white p-5 shadow-card ring-1 ring-line')}
      >
        <h2 id="dialog-title" className="display text-2xl text-navy">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
