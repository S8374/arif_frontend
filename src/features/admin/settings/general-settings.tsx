'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { FormField } from '@/components/shared/form-field';
import { NativeSelect } from '@/components/admin/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useMoneyAccounts } from '@/features/admin/money-accounts';
import { api, uploadFiles } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';

type Settings = Record<string, unknown>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-4 rounded-lg border bg-background p-5"><h2 className="text-sm font-medium">{title}</h2><div className="grid gap-4 sm:grid-cols-2">{children}</div></section>;
}

export function GeneralSettings() {
  const { data, dataUpdatedAt } = useQuery({ queryKey: ['settings'], queryFn: () => api.get<Settings>('/settings') });
  if (!data) return <div className="h-96 animate-pulse rounded-lg bg-muted" />;
  return <SettingsForm key={dataUpdatedAt} data={data} />;
}

function SettingsForm({ data }: { data: Settings }) {
  const qc = useQueryClient();
  const { data: accounts } = useMoneyAccounts();
  const [v, setV] = useState<Settings>(data);
  const [saving, setSaving] = useState(false);

  const str = (k: string) => String(v[k] ?? '');
  const set = (k: string, val: unknown) => setV((s) => ({ ...s, [k]: val }));
  const text = (k: string, label: string, opts: { hint?: string; full?: boolean; textarea?: boolean } = {}) => (
    <FormField id={k} label={label} hint={opts.hint} className={opts.full ? 'sm:col-span-2' : ''}>
      {opts.textarea ? <Textarea id={k} rows={3} value={str(k)} onChange={(e) => set(k, e.target.value)} /> : <Input id={k} value={str(k)} onChange={(e) => set(k, e.target.value)} />}
    </FormField>
  );
  const toggle = (k: string, label: string, hint?: string) => (
    <label className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm">
      <span>{label}{hint && <span className="block text-xs text-muted-foreground">{hint}</span>}</span>
      <Switch checked={!!v[k]} onCheckedChange={(c) => set(k, c)} />
    </label>
  );
  const bar = (v['announcement.bar'] ?? { enabled: false, text: '' }) as { enabled: boolean; text: string; link?: string };
  const social = (v['social.links'] ?? []) as { platform: string; url: string }[];

  async function save() {
    setSaving(true);
    try {
      const changed = Object.fromEntries(Object.entries(v).filter(([k, val]) => JSON.stringify(val) !== JSON.stringify(data[k])));
      if (!Object.keys(changed).length) return toast.info('No changes');
      await api.patch('/settings', changed);
      toast.success('Settings saved — the storefront updates within a minute');
      void qc.invalidateQueries({ queryKey: ['settings'] });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Section title="Store identity">
        {text('general.siteName', 'Store name')}
        {text('general.tagline', 'Tagline')}
        <FormField id="logo" label="Logo" hint="PNG/WebP, transparent background recommended">
          <div className="flex gap-2">
            <Input id="logo" value={str('general.logoUrl')} onChange={(e) => set('general.logoUrl', e.target.value)} />
            <label className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border px-2.5 text-sm hover:bg-muted">Upload<input type="file" hidden accept="image/png,image/webp,image/jpeg" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { set('general.logoUrl', (await uploadFiles([f]))[0]!.url); } catch (er) { toast.error(errorMessage(er)); } }} /></label>
          </div>
        </FormField>
        {text('general.faviconUrl', 'Favicon URL')}
        {text('footer.about', 'Footer about text', { full: true, textarea: true })}
      </Section>
      <Section title="Contact">
        {text('contact.phone', 'Phone')}
        {text('contact.email', 'Email')}
        {text('contact.address', 'Address', { full: true })}
        <div className="space-y-2 sm:col-span-2">
          <p className="text-sm font-medium">Social links</p>
          {social.map((s, i) => (
            <div key={i} className="flex gap-2">
              <Input aria-label="Platform" className="w-40" placeholder="facebook" value={s.platform} onChange={(e) => set('social.links', social.map((x, j) => (j === i ? { ...x, platform: e.target.value } : x)))} />
              <Input aria-label="URL" placeholder="https://…" value={s.url} onChange={(e) => set('social.links', social.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              <Button variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => set('social.links', social.filter((_, j) => j !== i))}><Trash2 /></Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => set('social.links', [...social, { platform: '', url: '' }])}><Plus className="size-3.5" /> Add link</Button>
        </div>
      </Section>
      <Section title="Announcement bar">
        <label className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm sm:col-span-2">Show announcement bar<Switch checked={bar.enabled} onCheckedChange={(c) => set('announcement.bar', { ...bar, enabled: c })} /></label>
        <FormField id="bartext" label="Text"><Input id="bartext" value={bar.text} onChange={(e) => set('announcement.bar', { ...bar, text: e.target.value })} /></FormField>
        <FormField id="barlink" label="Link (optional)"><Input id="barlink" value={bar.link ?? ''} onChange={(e) => set('announcement.bar', { ...bar, link: e.target.value || undefined })} /></FormField>
      </Section>
      <Section title="SEO defaults">
        {text('seo.defaultTitle', 'Default title')}
        {text('seo.defaultDescription', 'Default description')}
      </Section>
      <Section title="Payments & tax">
        {toggle('payment.codEnabled', 'Cash on delivery')}
        {toggle('payment.sslcommerzEnabled', 'Online payment (SSLCommerz)', 'Requires store credentials in the server environment')}
        <FormField id="codacct" label="COD collections go to" hint="Where courier remittances are recorded by default">
          <NativeSelect id="codacct" className="w-full" value={str('payment.codMoneyAccountId')} onChange={(e) => set('payment.codMoneyAccountId', e.target.value || null)}>
            <option value="">Cash on Hand (default)</option>
            {accounts?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </NativeSelect>
        </FormField>
        {text('tax.vatRatePercent', 'VAT rate (%)', { hint: '0 to disable' })}
        {toggle('tax.pricesIncludeTax', 'Prices include VAT', 'If off, VAT is added at checkout')}
      </Section>
      <Section title="Notifications">
        {text('notification.newOrderEmail', 'New order email')}
        {text('notification.lowStockEmail', 'Low stock email')}
      </Section>
      <div className="sticky bottom-4 flex justify-end"><Button onClick={save} disabled={saving} className="shadow-md">{saving ? 'Saving…' : 'Save settings'}</Button></div>
    </div>
  );
}
