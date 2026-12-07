'use client';

import { useQuery } from '@tanstack/react-query';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { api } from '@/lib/api/client';
import { formatDate, formatMoney } from '@/lib/format';

interface GL { account: { code: string; name: string }; openingBalance: string; closingBalance: string; lines: { id: string; memo: string | null; debit: string; credit: string; balance: string; entry: { number: string; date: string; description: string } }[] }

/** General-ledger drill-down for one account. */
export function LedgerSheet({ accountId, range, onClose }: { accountId: string | null; range: { from: string; to: string }; onClose: () => void }) {
  const { data } = useQuery({ queryKey: ['gl', accountId, range], queryFn: () => api.get<GL>(`/accounting/reports/general-ledger/${accountId}`, range), enabled: !!accountId });
  return (
    <Sheet open={!!accountId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader><SheetTitle>{data ? `${data.account.code} · ${data.account.name}` : 'General ledger'}</SheetTitle></SheetHeader>
        {data && (
          <div className="px-4 pb-6">
            <p className="mb-3 text-xs text-muted-foreground">{range.from} → {range.to}</p>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Date</th><th className="font-normal">Entry</th><th className="text-right font-normal">Debit</th><th className="text-right font-normal">Credit</th><th className="text-right font-normal">Balance</th></tr></thead>
              <tbody>
                <tr className="border-t text-muted-foreground"><td colSpan={4} className="py-2">Opening balance</td><td className="text-right tabular-nums">{formatMoney(data.openingBalance, { decimals: true })}</td></tr>
                {data.lines.map((l) => (
                  <tr key={l.id} className="border-t align-top">
                    <td className="py-2 whitespace-nowrap">{formatDate(l.entry.date)}</td>
                    <td className="pr-2">{l.entry.description}<span className="block text-xs text-muted-foreground">{l.entry.number}{l.memo && ` · ${l.memo}`}</span></td>
                    <td className="text-right tabular-nums">{Number(l.debit) ? formatMoney(l.debit, { decimals: true }) : ''}</td>
                    <td className="text-right tabular-nums">{Number(l.credit) ? formatMoney(l.credit, { decimals: true }) : ''}</td>
                    <td className="text-right tabular-nums">{formatMoney(l.balance, { decimals: true })}</td>
                  </tr>
                ))}
                <tr className="border-t font-semibold"><td colSpan={4} className="py-2">Closing balance</td><td className="text-right tabular-nums">{formatMoney(data.closingBalance, { decimals: true })}</td></tr>
              </tbody>
            </table>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
