'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { DataTable } from '@/components/admin/data-table';
import { EntityFormDialog, useEditing } from '@/components/admin/entity-form-dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { StatusBadge } from '@/features/account/order-status-badge';
import { categoryOptions, useAdminCategories, useAttributes, useBrands, type AdminCategory, type Brand } from '@/features/admin/catalog-queries';
import { api } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';

export default function CategoriesPage() {
  const qc = useQueryClient();
  const { data: cats, isLoading } = useAdminCategories();
  const { data: brands } = useBrands();
  const { data: attrs } = useAttributes();
  const cat = useEditing<AdminCategory>();
  const brand = useEditing<Brand>();
  const [newValue, setNewValue] = useState<Record<string, { value: string; swatch: string }>>({});
  const opts = categoryOptions(cats);
  const label = (id: string) => opts.find((o) => o.id === id)?.label ?? '';

  return (
    <div>
      <PageHeader title="Catalogue setup" description="Categories, brands and variant attributes." />
      <Tabs defaultValue="categories">
        <TabsList><TabsTrigger value="categories">Categories</TabsTrigger><TabsTrigger value="brands">Brands</TabsTrigger><TabsTrigger value="attributes">Sizes & colours</TabsTrigger></TabsList>
        <TabsContent value="categories" className="mt-4 space-y-3">
          <div className="flex justify-end"><Button onClick={cat.create}><Plus className="size-4" /> Add category</Button></div>
          <DataTable
            rows={[...(cats ?? [])].sort((a, b) => label(a.id).localeCompare(label(b.id)))}
            loading={isLoading}
            rowKey={(c) => c.id}
            onRowClick={cat.edit}
            columns={[
              { key: 'name', header: 'Category', cell: (c) => <span>{label(c.id)}<span className="block text-xs text-muted-foreground">/{c.slug}</span></span> },
              { key: 'products', header: 'Products', align: 'right', cell: (c) => c._count.products },
              { key: 'order', header: 'Sort', align: 'right', cell: (c) => c.sortOrder },
              { key: 'status', header: 'Status', cell: (c) => <StatusBadge status={c.isActive ? 'ACTIVE' : 'ARCHIVED'} /> },
              {
                key: 'del', header: '', align: 'right',
                cell: (c) => (
                  <span onClick={(e) => e.stopPropagation()}>
                    <ConfirmButton size="xs" variant="ghost" destructive title={`Delete ${c.name}?`} description="Only empty categories can be deleted." confirmLabel="Delete"
                      onConfirm={async () => { try { await api.delete(`/categories/${c.id}`); void qc.invalidateQueries({ queryKey: ['admin-categories'] }); } catch (e) { toast.error(errorMessage(e)); } }}>
                      Delete
                    </ConfirmButton>
                  </span>
                ),
              },
            ]}
          />
        </TabsContent>
        <TabsContent value="brands" className="mt-4 space-y-3">
          <div className="flex justify-end"><Button onClick={brand.create}><Plus className="size-4" /> Add brand</Button></div>
          <DataTable rows={brands} rowKey={(b) => b.id} onRowClick={brand.edit} columns={[{ key: 'name', header: 'Brand', cell: (b) => b.name }, { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.isActive ? 'ACTIVE' : 'ARCHIVED'} /> }]} />
        </TabsContent>
        <TabsContent value="attributes" className="mt-4 grid gap-4 md:grid-cols-2">
          {attrs?.map((a) => (
            <section key={a.id} className="space-y-3 rounded-lg border bg-background p-5">
              <h2 className="text-sm font-medium">{a.name}</h2>
              <div className="flex flex-wrap gap-2">
                {a.values.map((v) => (
                  <span key={v.id} className="flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs">{v.swatch && <span className="size-3 rounded-full border" style={{ background: v.swatch }} />}{v.value}</span>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const nv = newValue[a.id];
                  if (!nv?.value) return;
                  try {
                    await api.post(`/categories/attributes/${a.id}/values`, { value: nv.value, swatch: a.slug === 'color' ? nv.swatch || null : null });
                    setNewValue((s) => ({ ...s, [a.id]: { value: '', swatch: '' } }));
                    void qc.invalidateQueries({ queryKey: ['attributes'] });
                  } catch (er) {
                    toast.error(errorMessage(er));
                  }
                }}
              >
                <Input className="h-8" placeholder={`New ${a.name.toLowerCase()}`} value={newValue[a.id]?.value ?? ''} onChange={(e) => setNewValue((s) => ({ ...s, [a.id]: { swatch: s[a.id]?.swatch ?? '#000000', value: e.target.value } }))} />
                {a.slug === 'color' && <input type="color" aria-label="Swatch" className="h-8 w-10 rounded border" value={newValue[a.id]?.swatch || '#000000'} onChange={(e) => setNewValue((s) => ({ ...s, [a.id]: { value: s[a.id]?.value ?? '', swatch: e.target.value } }))} />}
                <Button type="submit" size="sm" variant="outline">Add</Button>
              </form>
            </section>
          ))}
        </TabsContent>
      </Tabs>

      <EntityFormDialog
        open={cat.open}
        onOpenChange={cat.setOpen}
        title={cat.row ? 'Edit category' : 'New category'}
        initial={cat.row ? { name: cat.row.name, slug: cat.row.slug, parentId: cat.row.parentId ?? '', description: cat.row.description ?? '', imageUrl: cat.row.imageUrl ?? '', sortOrder: String(cat.row.sortOrder), isActive: cat.row.isActive, seoTitle: cat.row.seoTitle ?? '', seoDescription: cat.row.seoDescription ?? '' } : { isActive: true, sortOrder: '0' }}
        fields={[
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'slug', label: 'URL slug', type: 'text', hint: 'Auto-generated if empty' },
          { name: 'parentId', label: 'Parent', type: 'select', empty: 'None (top level)', options: opts.filter((o) => o.id !== cat.row?.id).map((o) => ({ value: o.id, label: o.label })) },
          { name: 'sortOrder', label: 'Sort order', type: 'number' },
          { name: 'imageUrl', label: 'Image', type: 'file', accept: 'image/jpeg,image/png,image/webp' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'seoTitle', label: 'SEO title', type: 'text' },
          { name: 'seoDescription', label: 'SEO description', type: 'text' },
          { name: 'isActive', label: 'Visible in store', type: 'switch' },
        ]}
        onSubmit={async (v) => {
          const body = { ...v, slug: v.slug || undefined, sortOrder: (v.sortOrder as number | null) ?? 0 };
          if (cat.row) await api.patch(`/categories/${cat.row.id}`, body);
          else await api.post('/categories', body);
          toast.success('Category saved');
          void qc.invalidateQueries({ queryKey: ['admin-categories'] });
        }}
      />
      <EntityFormDialog
        open={brand.open}
        onOpenChange={brand.setOpen}
        title={brand.row ? 'Edit brand' : 'New brand'}
        initial={brand.row ? { name: brand.row.name, isActive: brand.row.isActive } : { isActive: true }}
        fields={[{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'logoUrl', label: 'Logo', type: 'file' }, { name: 'isActive', label: 'Active', type: 'switch' }]}
        onSubmit={async (v) => {
          if (brand.row) await api.patch(`/categories/brands/${brand.row.id}`, v);
          else await api.post('/categories/brands', v);
          void qc.invalidateQueries({ queryKey: ['brands'] });
        }}
      />
    </div>
  );
}
