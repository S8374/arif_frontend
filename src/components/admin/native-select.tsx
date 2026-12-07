import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Styled native <select>: accessible, works with react-hook-form `register`, no portal quirks. */
export function NativeSelect({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select className={cn('h-8 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive', className)} {...props}>
      {children}
    </select>
  );
}
