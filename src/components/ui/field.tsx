import { cn } from '@/lib/cn';
import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-navy">{label}</span>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-amber focus:ring-4 focus:ring-amber/15',
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full min-h-28 rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-amber focus:ring-4 focus:ring-amber/15',
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none transition focus:border-amber focus:ring-4 focus:ring-amber/15',
        className,
      )}
      {...props}
    />
  );
}
