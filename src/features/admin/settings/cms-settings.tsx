'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, dateInput, useEditing } from '@/components/admin/entity-form-dialog';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { StatusBadge } from '@/features/account/order-status-badge';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';
import { formatDate, formatMoney, humanize } from '@/lib/format';

interface Section { id: string; type: string; title: string | null; subtitle: string | null; config: Record<string, unknown>; sortOrder: number; isActive: boolean }
interface Banner { id: string; placement: string; title: string | null; subtitle: string | null; imageUrl: string; mobileImageUrl: string | null; linkUrl: string | null; ctaLabel: string | null; sortOrder: number; isActive: boolean; startsAt: string | null; endsAt: string | null }
interface Page { id: string; slug: string; title: string; content: string; seoTitle: string | null; seoDescription: string | null; isPublished: boolean; updatedAt: string }
interface MenuItem { label: string; url: string; children?: MenuItem[] }
interface Shipping { id: string; name: string; description: string | null; districts: string[]; fee: string; freeAbove: string | null; estimatedDays: string | null; isActive: boolean; sortOrder: number }

const SECTION_TYPES = ['HERO', 'CATEGORY_GRID', 'PRODUCT_CAROUSEL', 'PROMO_BANNER', 'NEWSLETTER', 'RICH_TEXT'];
const SOURCES = [{ value: 'new-arrivals', label: 'New arrivals' }, { value: 'best-sellers', label: 'Best sellers' }, { value: 'featured', label: 'Featured' }, { value: 'on-sale', label: 'On sale' }];

export function HomepageSections() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['cms-sections'], queryFn: () => api.get<Section[]>('/cms/sections') });
  const edit = useEditing<Section>();
  const refresh = () => qc.invalidateQueries({ queryKey: ['cms-sections'] });
  const move = async (i: number, d: -1 | 1) => {
    const ids = (data ?? []).map((s) => s.id);
    [ids[i], ids[i + d]] = [ids[i + d]!, ids[i]!];
    await api.post('/cms/sections/reorder', { ids });
    void refresh();
  };
  const s = edit.row;
  return (
    <div className="space-y-3">
      <div className="flex justify-between"><p className="text-sm text-muted-foreground">Sections appear on the homepage in this order. Banner sections show banners with the matching placement.</p><Button size="sm" onClick={edit.create}><Plus className="size-3.5" /> Section</Button></div>
      <ul className="divide-y rounded-lg border bg-background">
        {data?.map((sec, i) => (
          <li key={sec.id} className="flex items-center gap-3 p-3 text-sm">
            <div className="flex flex-col">
              <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
              <button type="button" aria-label="Move down" disabled={i === data.length - 1} onClick={() => move(i, 1)} className="disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
            </div>
            <button type="button" className="flex-1 text-left hover:underline" onClick={() => edit.edit(sec)}>
              {sec.title || humanize(sec.type)}
              <span className="block text-xs text-muted-foreground">{humanize(sec.type)}{sec.config.source ? ` · ${String(sec.config.source)}` : ''}{sec.config.placement ? ` · placement “${String(sec.config.placement)}”` : ''}</span>
            </button>
            <Switch checked={sec.isActive} aria-label="Visible" onCheckedChange={async (c) => { await api.put(`/cms/sections/${sec.id}`, { type: sec.type, title: sec.title, subtitle: sec.subtitle, config: sec.config, isActive: c }); void refresh(); }} />
            <ConfirmButton size="icon-sm" variant="ghost" destructive className="text-muted-foreground" title="Delete this section?" confirmLabel="Delete" onConfirm={async () => { await api.delete(`/cms/sections/${sec.id}`); void refresh(); }}><Trash2 /></ConfirmButton>
          </li>
        ))}
      </ul>
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={s ? 'Edit section' : 'New section'}
        initial={s ? { type: s.type, title: s.title ?? '', subtitle: s.subtitle ?? '', source: String(s.config.source ?? ''), placement: String(s.config.placement ?? ''), limit: String(s.config.limit ?? ''), html: String(s.config.html ?? ''), isActive: s.isActive } : { type: 'PRODUCT_CAROUSEL', source: 'new-arrivals', limit: '8', isActive: true }}
        fields={[
          { name: 'type', label: 'Type', type: 'select', required: true, options: SECTION_TYPES.map((t) => ({ value: t, label: humanize(t) })) },
          { name: 'title', label: 'Title', type: 'text' },
          { name: 'subtitle', label: 'Subtitle', type: 'text', full: true },
          { name: 'source', label: 'Products (carousels)', type: 'select', options: SOURCES },
          { name: 'limit', label: 'Max items', type: 'number' },
          { name: 'placement', label: 'Banner placement (hero/promo)', type: 'text', placeholder: 'home-hero' },
          { name: 'html', label: 'Content HTML (rich text)', type: 'textarea' },
          { name: 'isActive', label: 'Visible', type: 'switch' },
        ]}
        onSubmit={async (v) => {
          const config: Record<string, unknown> = {};
          if (v.source) config.source = v.source;
          if (v.limit) config.limit = v.limit;
          if (v.placement) config.placement = v.placement;
          if (v.html) config.html = v.html;
          const body = { type: v.type, title: v.title, subtitle: v.subtitle, config, isActive: v.isActive };
          if (s) await api.put(`/cms/sections/${s.id}`, body);
          else await api.post('/cms/sections', { ...body, sortOrder: data?.length ?? 0 });
          void refresh();
        }} />
    </div>
  );
}

export function Banners() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['cms-banners'], queryFn: () => api.get<Banner[]>('/cms/banners') });
  const edit = useEditing<Banner>();
  const b = edit.row;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Button size="sm" onClick={edit.create}><Plus className="size-3.5" /> Banner</Button></div>
      <DataTable rows={data} rowKey={(r) => r.id} onRowClick={edit.edit}
        columns={[
          { key: 'img', header: '', className: 'w-24', cell: (r) => <div className="h-12 w-20 rounded bg-cover bg-center" style={{ backgroundImage: `url(${r.imageUrl})` }} /> },
          { key: 'title', header: 'Banner', cell: (r) => <span>{r.title ?? 'Untitled'}<span className="block text-xs text-muted-foreground">{r.linkUrl}</span></span> },
          { key: 'placement', header: 'Placement', cell: (r) => <code className="text-xs">{r.placement}</code> },
          { key: 'window', header: 'Schedule', cell: (r) => (r.startsAt || r.endsAt ? `${r.startsAt ? formatDate(r.startsAt) : '…'} → ${r.endsAt ? formatDate(r.endsAt) : '…'}` : 'Always') },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'ARCHIVED'} /> },
          { key: 'del', header: '', align: 'right', cell: (r) => <span onClick={(e) => e.stopPropagation()}><ConfirmButton size="xs" variant="ghost" destructive title="Delete banner?" confirmLabel="Delete" onConfirm={async () => { await api.delete(`/cms/banners/${r.id}`); void qc.invalidateQueries({ queryKey: ['cms-banners'] }); }}>Delete</ConfirmButton></span> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={b ? 'Edit banner' : 'New banner'}
        initial={b ? { placement: b.placement, title: b.title ?? '', subtitle: b.subtitle ?? '', imageUrl: b.imageUrl, mobileImageUrl: b.mobileImageUrl ?? '', linkUrl: b.linkUrl ?? '', ctaLabel: b.ctaLabel ?? '', sortOrder: String(b.sortOrder), isActive: b.isActive, startsAt: dateInput(b.startsAt), endsAt: dateInput(b.endsAt) } : { placement: 'home-hero', isActive: true, sortOrder: '0' }}
        fields={[
          { name: 'placement', label: 'Placement', type: 'select', required: true, options: [{ value: 'home-hero', label: 'Homepage hero' }, { value: 'home-promo', label: 'Homepage promo' }] },
          { name: 'sortOrder', label: 'Order', type: 'number' },
          { name: 'imageUrl', label: 'Image (desktop, ~2100×900)', type: 'file', accept: 'image/jpeg,image/png,image/webp' },
          { name: 'mobileImageUrl', label: 'Image (mobile, ~1080×1350)', type: 'file', accept: 'image/jpeg,image/png,image/webp' },
          { name: 'title', label: 'Headline', type: 'text' },
          { name: 'subtitle', label: 'Subheading', type: 'text' },
          { name: 'linkUrl', label: 'Link', type: 'text', placeholder: '/new-arrivals' },
          { name: 'ctaLabel', label: 'Button label', type: 'text' },
          { name: 'startsAt', label: 'Show from', type: 'date' },
          { name: 'endsAt', label: 'Show until', type: 'date' },
          { name: 'isActive', label: 'Active', type: 'switch' },
        ]}
        onSubmit={async (v) => { const body = { ...v, sortOrder: v.sortOrder ?? 0 }; if (b) await api.put(`/cms/banners/${b.id}`, body); else await api.post('/cms/banners', body); void qc.invalidateQueries({ queryKey: ['cms-banners'] }); }} />
    </div>
  );
}

export function Pages() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['cms-pages'], queryFn: () => api.get<Page[]>('/cms/admin/pages') });
  const edit = useEditing<Page>();
  const p = edit.row;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Button size="sm" onClick={edit.create}><Plus className="size-3.5" /> Page</Button></div>
      <DataTable rows={data} rowKey={(r) => r.id} onRowClick={edit.edit}
        columns={[
          { key: 'title', header: 'Page', cell: (r) => <span>{r.title}<span className="block text-xs text-muted-foreground">{['about', 'faq'].includes(r.slug) ? `/${r.slug}` : `/pages/${r.slug}`}</span></span> },
          { key: 'updated', header: 'Updated', cell: (r) => formatDate(r.updatedAt) },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.isPublished ? 'ACTIVE' : 'DRAFT'} /> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={p ? `Edit ${p.title}` : 'New page'}
        initial={p ? { slug: p.slug, title: p.title, content: p.content, seoTitle: p.seoTitle ?? '', seoDescription: p.seoDescription ?? '', isPublished: p.isPublished } : { isPublished: true }}
        fields={[
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'slug', label: 'Slug', type: 'text', required: true, hint: 'about, faq, privacy, terms, returns…' },
          { name: 'content', label: 'Content (HTML: <p>, <h2>, <ul>, <a>, <strong>)', type: 'textarea', rows: 14 },
          { name: 'seoTitle', label: 'SEO title', type: 'text' },
          { name: 'seoDescription', label: 'SEO description', type: 'text' },
          { name: 'isPublished', label: 'Published', type: 'switch' },
        ]}
        onSubmit={async (v) => { const body = { ...v, content: v.content ?? '' }; if (p) await api.put(`/cms/admin/pages/${p.id}`, body); else await api.post('/cms/admin/pages', body); void qc.invalidateQueries({ queryKey: ['cms-pages'] }); }} />
    </div>
  );
}

export function Menus() {
  const { data, dataUpdatedAt } = useQuery({ queryKey: ['cms-menus'], queryFn: () => api.get<Record<string, MenuItem[]>>('/cms/admin/menus') });
  if (!data) return <div className="h-40 animate-pulse rounded-lg bg-muted" />;
  return <MenuEditor key={dataUpdatedAt} data={data} />;
}

function MenuEditor({ data }: { data: Record<string, MenuItem[]> }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Record<string, MenuItem[]>>(() => Object.fromEntries(Object.entries(data).map(([k, items]) => [k, items.map(({ label, url }) => ({ label, url }))])));
  const names: Record<string, string> = { main: 'Main navigation (after categories)', 'footer-help': 'Footer — Help', 'footer-company': 'Footer — Company' };
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {Object.entries(draft).map(([handle, items]) => (
        <section key={handle} className="space-y-2 rounded-lg border bg-background p-4">
          <h3 className="text-sm font-medium">{names[handle] ?? handle}</h3>
          {items.map((it, i) => (
            <div key={i} className="flex gap-1.5">
              <Input aria-label="Label" className="h-8" value={it.label} onChange={(e) => setDraft({ ...draft, [handle]: items.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              <Input aria-label="URL" className="h-8" value={it.url} onChange={(e) => setDraft({ ...draft, [handle]: items.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
              <Button variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => setDraft({ ...draft, [handle]: items.filter((_, j) => j !== i) })}><Trash2 /></Button>
            </div>
          ))}
          <div className="flex justify-between">
            <Button variant="ghost" size="xs" onClick={() => setDraft({ ...draft, [handle]: [...items, { label: '', url: '/' }] })}><Plus className="size-3" /> Link</Button>
            <Button size="xs" onClick={async () => { try { await api.put(`/cms/menus/${handle}`, { items: items.filter((x) => x.label && x.url) }); toast.success('Menu saved'); void qc.invalidateQueries({ queryKey: ['cms-menus'] }); } catch (e) { toast.error(errorMessage(e)); } }}>Save</Button>
          </div>
        </section>
      ))}
    </div>
  );
}

export function ShippingMethods() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['shipping-admin'], queryFn: () => api.get<Shipping[]>('/shipping/admin/methods') });
  const edit = useEditing<Shipping>();
  const s = edit.row;
  return (
    <div className="space-y-3">
      <div className="flex justify-between"><p className="text-sm text-muted-foreground">A method with listed districts applies only to those; one with no districts applies everywhere else.</p><Button size="sm" onClick={edit.create}><Plus className="size-3.5" /> Method</Button></div>
      <DataTable rows={data} rowKey={(r) => r.id} onRowClick={edit.edit}
        columns={[
          { key: 'name', header: 'Method', cell: (r) => <span>{r.name}<span className="block text-xs text-muted-foreground">{r.estimatedDays}</span></span> },
          { key: 'districts', header: 'Districts', className: 'whitespace-normal', cell: (r) => (r.districts.length ? r.districts.join(', ') : 'All others') },
          { key: 'fee', header: 'Charge', align: 'right', cell: (r) => formatMoney(r.fee) },
          { key: 'free', header: 'Free above', align: 'right', cell: (r) => (r.freeAbove ? formatMoney(r.freeAbove) : '—') },
          { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.isActive ? 'ACTIVE' : 'ARCHIVED'} /> },
        ]}
      />
      <EntityFormDialog open={edit.open} onOpenChange={edit.setOpen} title={s ? 'Edit delivery method' : 'New delivery method'}
        initial={s ? { name: s.name, description: s.description ?? '', districts: s.districts.join(', '), fee: String(Number(s.fee)), freeAbove: s.freeAbove ? String(Number(s.freeAbove)) : '', estimatedDays: s.estimatedDays ?? '', sortOrder: String(s.sortOrder), isActive: s.isActive } : { isActive: true, sortOrder: '0' }}
        fields={[
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'estimatedDays', label: 'Delivery time', type: 'text', placeholder: '1-2 days' },
          { name: 'fee', label: 'Charge (৳)', type: 'money', required: true },
          { name: 'freeAbove', label: 'Free above (৳)', type: 'money' },
          { name: 'districts', label: 'Districts (comma separated)', type: 'textarea', hint: 'Leave empty for "everywhere else"' },
          { name: 'sortOrder', label: 'Order', type: 'number' },
          { name: 'isActive', label: 'Active', type: 'switch' },
        ]}
        onSubmit={async (v) => {
          const body = { ...v, districts: String(v.districts ?? '').split(',').map((d) => d.trim()).filter(Boolean), sortOrder: v.sortOrder ?? 0 };
          if (s) await api.put(`/shipping/methods/${s.id}`, body); else await api.post('/shipping/methods', body);
          void qc.invalidateQueries({ queryKey: ['shipping-admin'] });
        }} />
    </div>
  );
}

export function Inbox() {
  const { data: messages } = useQuery({ queryKey: ['contact-messages'], queryFn: () => api.list<{ id: string; name: string; email: string; phone: string | null; subject: string | null; message: string; createdAt: string }>('/cms/messages', { pageSize: 50 }) });
  const { data: subs } = useQuery({ queryKey: ['subscribers'], queryFn: () => api.list<{ id: string; email: string; createdAt: string }>('/cms/subscribers', { pageSize: 100 }) });
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <section className="rounded-lg border bg-background">
        <h3 className="border-b p-4 text-sm font-medium">Contact messages ({messages?.meta.total ?? 0})</h3>
        <ul className="divide-y">{messages?.items.map((m) => <li key={m.id} className="space-y-1 p-4 text-sm"><p className="font-medium">{m.subject || 'No subject'} <span className="font-normal text-muted-foreground">— {m.name} · <a href={`mailto:${m.email}`} className="underline">{m.email}</a> {m.phone}</span></p><p className="whitespace-pre-line text-muted-foreground">{m.message}</p><p className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</p></li>)}</ul>
      </section>
      <section className="rounded-lg border bg-background">
        <h3 className="border-b p-4 text-sm font-medium">Newsletter subscribers ({subs?.meta.total ?? 0})</h3>
        <ul className="max-h-[60vh] divide-y overflow-y-auto">{subs?.items.map((s) => <li key={s.id} className="flex justify-between px-4 py-2 text-sm"><span>{s.email}</span><span className="text-xs text-muted-foreground">{formatDate(s.createdAt)}</span></li>)}</ul>
      </section>
    </div>
  );
}
