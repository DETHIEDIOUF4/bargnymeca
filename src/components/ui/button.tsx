import { cn } from '@/lib/cn';
import Link from 'next/link';
import { ButtonHTMLAttributes } from 'react';

const styles = {
  primary:
    'bg-amber text-white hover:bg-amber-2 shadow-[0_8px_20px_rgba(13,148,136,0.28)]',
  dark: 'bg-navy text-white hover:bg-navy-2',
  ghost: 'bg-white text-navy border border-line hover:bg-sand',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

export function Button({
  className,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50',
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  className,
  variant = 'primary',
  children,
}: {
  href: string;
  className?: string;
  variant?: keyof typeof styles;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition',
        styles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
