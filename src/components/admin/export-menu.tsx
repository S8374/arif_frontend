'use client';

import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { buttonVariants } from '@/components/ui/button';
import { downloadFile } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { useCan } from '@/hooks/use-can';

export function ExportMenu({ report, range }: { report: string; range: { from: string; to: string } }) {
  const can = useCan();
  if (!can('reports.export')) return null;
  const go = async (format: 'csv' | 'xlsx' | 'pdf') => {
    try {
      await downloadFile(`/reports/${report}`, { ...range, format }, `${report}_${range.from}_${range.to}.${format}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={buttonVariants({ variant: 'outline', size: 'sm' })}>
        <Download className="size-3.5" /> Export
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => go('csv')}>CSV</DropdownMenuItem>
        <DropdownMenuItem onClick={() => go('xlsx')}>Excel (.xlsx)</DropdownMenuItem>
        <DropdownMenuItem onClick={() => go('pdf')}>PDF</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
