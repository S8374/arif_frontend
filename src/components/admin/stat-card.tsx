import { useId, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** KPI tile. Exposed as a labelled group so assistive tech reads "label, value". */
export function StatCard({ label, value, hint, icon: Icon, tone }: { label: string; value: ReactNode; hint?: ReactNode; icon?: LucideIcon; tone?: 'positive' | 'negative' }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="rounded-lg border bg-background p-4">
      <div className="flex items-center justify-between">
        <p id={id} className="text-xs font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className="size-4 text-muted-foreground" strokeWidth={1.7} aria-hidden />}
      </div>
      <p data-slot="stat-value" className={cn('mt-2 text-2xl font-semibold tracking-tight tabular-nums', tone === 'negative' && 'text-red-700', tone === 'positive' && 'text-emerald-700')}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
