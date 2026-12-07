'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/admin/native-select';
import { FormField } from '@/components/shared/form-field';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatMoney } from '@/lib/format';

interface Line { accountId: string; debit: string; credit: string; memo: string }
const blank = (): Line => ({ accountId: '', debit: '', credit: '', memo: '' });
const cents = (v: string) => Math.round(Number(v || 0) * 100);

export function ManualJournalDialog({ open, onOpenChange, accounts, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; accounts: { id: string; code: string; name: string; isActive: boolean }[]; onDone: () => void }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState<Line[]>([blank(), blank()]);
  const [pending, setPending] = useState(false);
  // Compare in integer paisa to avoid float rounding.
  const dr = lines.reduce((n, l) => n + cents(l.debit), 0);
  const cr = lines.reduce((n, l) => n + cents(l.credit), 0);
  const balanced = dr === cr && dr > 0;
  const upd = (i: number, patch: Partial<Line>) => setLines(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Manual journal entry</DialogTitle>
          <DialogDescription>For adjustments not covered by business documents (e.g. owner drawings, opening balances, accruals). Debits must equal credits. Posted entries cannot be edited — only reversed.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
          <FormField id="jdate" label="Date"><Input id="jdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></FormField>
          <FormField id="jdesc" label="Description"><Input id="jdesc" value={description} onChange={(e) => setDescription(e.target.value)} /></FormField>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-normal">Account</th><th className="font-normal">Debit</th><th className="font-normal">Credit</th><th className="font-normal">Memo</th><th /></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td className="py-1 pr-2"><NativeSelect aria-label="Account" className="w-full" value={l.accountId} onChange={(e) => upd(i, { accountId: e.target.value })}><option value="">Select account</option>{accounts.filter((a) => a.isActive).map((a) => <option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</NativeSelect></td>
                <td className="pr-2"><Input aria-label="Debit" inputMode="decimal" className="h-8 w-28" value={l.debit} onChange={(e) => upd(i, { debit: e.target.value, credit: e.target.value ? '' : l.credit })} /></td>
                <td className="pr-2"><Input aria-label="Credit" inputMode="decimal" className="h-8 w-28" value={l.credit} onChange={(e) => upd(i, { credit: e.target.value, debit: e.target.value ? '' : l.debit })} /></td>
                <td className="pr-2"><Input aria-label="Memo" className="h-8" value={l.memo} onChange={(e) => upd(i, { memo: e.target.value })} /></td>
                <td>{lines.length > 2 && <button type="button" aria-label="Remove line" onClick={() => setLines(lines.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>}</td>
              </tr>
            ))}
            <tr className="border-t text-sm font-medium"><td className="py-2"><Button type="button" size="xs" variant="ghost" onClick={() => setLines([...lines, blank()])}><Plus className="size-3" /> Line</Button></td><td className="tabular-nums">{formatMoney(dr / 100, { decimals: true })}</td><td className="tabular-nums">{formatMoney(cr / 100, { decimals: true })}</td><td colSpan={2} className={balanced ? 'text-emerald-700' : 'text-red-700'}>{balanced ? 'Balanced' : `Difference ${formatMoney(Math.abs(dr - cr) / 100, { decimals: true })}`}</td></tr>
          </tbody>
        </table>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            disabled={!balanced || pending || description.trim().length < 3 || lines.some((l) => !l.accountId && (l.debit || l.credit))}
            onClick={async () => {
              setPending(true);
              try {
                await api.post('/accounting/journals', { date, description, lines: lines.filter((l) => l.accountId && (l.debit || l.credit)).map((l) => ({ accountId: l.accountId, debit: l.debit || undefined, credit: l.credit || undefined, memo: l.memo || undefined })) });
                toast.success('Journal entry posted');
                setLines([blank(), blank()]);
                setDescription('');
                onOpenChange(false);
                onDone();
              } catch (e) {
                toast.error(errorMessage(e));
              } finally {
                setPending(false);
              }
            }}
          >
            Post entry
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
