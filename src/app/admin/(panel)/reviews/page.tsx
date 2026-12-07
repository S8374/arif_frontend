'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { NativeSelect } from '@/components/admin/native-select';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { useListState } from '@/hooks/use-list-state';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/format';

interface Review { id: string; rating: number; title: string | null; body: string | null; status: string; createdAt: string; product: { name: string; slug: string }; customer: { name: string } }

export default function ReviewsPage() {
  const qc = useQueryClient();
  const list = useListState({ status: 'PENDING' });
  const { data, isLoading } = useQuery({ queryKey: ['reviews', list.query], queryFn: () => api.list<Review>('/reviews', list.query) });
  const moderate = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.patch(`/reviews/${id}`, { status });
      void qc.invalidateQueries({ queryKey: ['reviews'] });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <div>
      <PageHeader title="Reviews" description="Approve verified-purchase reviews before they appear on product pages." />
      <DataTable
        toolbar={
          <NativeSelect aria-label="Status" value={list.filters.status} onChange={(e) => list.setFilter('status', e.target.value)}>
            <option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="">All</option>
          </NativeSelect>
        }
        rows={data?.items} meta={data?.meta} onPageChange={list.setPage} loading={isLoading} rowKey={(r) => r.id}
        empty="No reviews to moderate."
        columns={[
          { key: 'product', header: 'Product', cell: (r) => <Link href={`/product/${r.product.slug}`} target="_blank" className="hover:underline">{r.product.name}</Link> },
          { key: 'rating', header: 'Rating', cell: (r) => '★'.repeat(r.rating) },
          { key: 'review', header: 'Review', className: 'max-w-md whitespace-normal', cell: (r) => <span>{r.title && <strong className="block">{r.title}</strong>}{r.body}</span> },
          { key: 'by', header: 'Customer', cell: (r) => <span>{r.customer.name}<span className="block text-xs text-muted-foreground">{formatDate(r.createdAt)}</span></span> },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
          { key: 'act', header: '', align: 'right', cell: (r) => r.status === 'PENDING' && <span className="flex justify-end gap-1"><Button size="xs" onClick={() => moderate(r.id, 'APPROVED')}>Approve</Button><Button size="xs" variant="outline" onClick={() => moderate(r.id, 'REJECTED')}>Reject</Button></span> },
        ]}
      />
    </div>
  );
}
