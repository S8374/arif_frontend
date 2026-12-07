import { cn } from '@/lib/utils';
import { formatMoney } from '@/lib/format';

export function Price({ selling, regular, className, size = 'sm' }: { selling: string; regular?: string | null; className?: string; size?: 'sm' | 'lg' }) {
  const onSale = regular && Number(regular) > Number(selling);
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span className={cn('font-medium tabular-nums', size === 'lg' ? 'text-2xl' : 'text-sm')}>{formatMoney(selling)}</span>
      {onSale && <span className={cn('text-muted-foreground line-through tabular-nums', size === 'lg' ? 'text-base' : 'text-xs')}>{formatMoney(regular)}</span>}
    </div>
  );
}
