import { Badge } from '@/components/ui/badge';
import { humanize } from '@/lib/format';
import type { OrderStatus, PaymentStatus } from '@/types/api';

const TONE: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-sky-100 text-sky-900',
  PROCESSING: 'bg-sky-100 text-sky-900',
  READY_TO_SHIP: 'bg-indigo-100 text-indigo-900',
  SHIPPED: 'bg-indigo-100 text-indigo-900',
  DELIVERED: 'bg-emerald-100 text-emerald-900',
  CANCELLED: 'bg-zinc-200 text-zinc-700',
  RETURNED: 'bg-rose-100 text-rose-900',
  REFUNDED: 'bg-zinc-200 text-zinc-700',
  UNPAID: 'bg-amber-100 text-amber-900',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-900',
  PAID: 'bg-emerald-100 text-emerald-900',
  PARTIALLY_REFUNDED: 'bg-zinc-200 text-zinc-700',
  APPROVED: 'bg-emerald-100 text-emerald-900',
  REJECTED: 'bg-rose-100 text-rose-900',
  VOIDED: 'bg-zinc-200 text-zinc-700',
  DRAFT: 'bg-zinc-100 text-zinc-700',
  ACTIVE: 'bg-emerald-100 text-emerald-900',
  ARCHIVED: 'bg-zinc-200 text-zinc-700',
};

export function StatusBadge({ status }: { status: OrderStatus | PaymentStatus | string }) {
  return <Badge variant="secondary" className={`border-0 font-normal ${TONE[status] ?? ''}`}>{humanize(status)}</Badge>;
}
