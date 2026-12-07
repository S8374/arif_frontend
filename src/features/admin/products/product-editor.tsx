'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/page-header';
import { NativeSelect } from '@/components/admin/native-select';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { FormField } from '@/components/shared/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { categoryOptions, useAdminCategories, useAttributes, useBrands } from '@/features/admin/catalog-queries';
import { useCan } from '@/hooks/use-can';
import { api } from '@/lib/api/client';
import { ApiError, errorMessage } from '@/lib/api/errors';
import { cn } from '@/lib/utils';
import { ImageManager, type ImageItem } from './image-manager';
import { ManualSaleDialog } from '../orders/manual-sale-dialog';

export interface VariantRow {
  id?: string;
  sku: string;
  price: string;
  costPrice: string;
  attributeValueIds: string[];
  isActive: boolean;
  lowStockThreshold: number;
}

export interface ProductFormValue {
  name: string; slug: string; sku: string; shortDescription: string; description: string; categoryId: string; brandId: string;
  regularPrice: string; sellingPrice: string; status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'; isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean;
  tags: string; seoTitle: string; seoDescription: string; images: ImageItem[]; variants: VariantRow[];
}

export const EMPTY_PRODUCT: ProductFormValue = {
  name: '', slug: '', sku: '', shortDescription: '', description: '', categoryId: '', brandId: '', regularPrice: '', sellingPrice: '', status: 'DRAFT',
  isFeatured: false, isNewArrival: true, isBestSeller: false, tags: '', seoTitle: '', seoDescription: '', images: [], variants: [],
};

function Card({ title, children, description }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border bg-background p-5">
      <div><h2 className="text-sm font-medium">{title}</h2>{description && <p className="text-xs text-muted-foreground">{description}</p>}</div>
      {children}
    </section>
  );
}

export function ProductEditor({ id, initial }: { id?: string; initial: ProductFormValue }) {
  const router = useRouter();
  const qc = useQueryClient();
  const can = useCan();
  const [v, setV] = useState<ProductFormValue>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { data: cats } = useAdminCategories();
  const { data: attrs } = useAttributes();
  const { data: brands } = useBrands();
  const sizeAttr = attrs?.find((a) => a.slug === 'size');
  const colorAttr = attrs?.find((a) => a.slug === 'color');
  const [pickSizes, setPickSizes] = useState<string[]>([]);
  const [pickColors, setPickColors] = useState<string[]>([]);
  const [saleOpen, setSaleOpen] = useState(false);
  const [newSize, setNewSize] = useState('');
  const [newColor, setNewColor] = useState('');
  const canManageCatalog = can('categories.manage');

  /** Adds custom values (e.g. "38, 39, 40") to an attribute and selects them; existing values are just selected. */
  async function addValues(attr: NonNullable<typeof sizeAttr>, raw: string, pick: (ids: string[]) => void, clear: () => void) {
    const wanted = [...new Set(raw.split(',').map((x) => x.trim()).filter(Boolean))];
    if (!wanted.length) return;
    const ids: string[] = [];
    try {
      for (const w of wanted) {
        const existing = attr.values.find((x) => x.value.toLowerCase() === w.toLowerCase());
        ids.push(existing ? existing.id : (await api.post<{ id: string }>(`/categories/attributes/${attr.id}/values`, { value: w })).id);
      }
      await qc.invalidateQueries({ queryKey: ['attributes'] });
      pick(ids);
      clear();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }
  const set = <K extends keyof ProductFormValue>(k: K, val: ProductFormValue[K]) => setV((s) => ({ ...s, [k]: val }));
  const valueName = useMemo(() => new Map((attrs ?? []).flatMap((a) => a.values.map((x) => [x.id, x.value] as const))), [attrs]);
  const usedColors = useMemo(() => (colorAttr?.values ?? []).filter((c) => v.variants.some((r) => r.attributeValueIds.includes(c.id))), [colorAttr, v.variants]);

  /** Builds every size × colour combination not already present. */
  function generate() {
    if (!v.sku) {
      toast.error('Set the base SKU first');
      return;
    }
    const sizes = pickSizes.length ? pickSizes : [null];
    const colors = pickColors.length ? pickColors : [null];
    const existing = new Set(v.variants.map((r) => [...r.attributeValueIds].sort().join('|')));
    const added: VariantRow[] = [];
    for (const c of colors) for (const s of sizes) {
      const ids = [c, s].filter(Boolean) as string[];
      const key = [...ids].sort().join('|');
      if (existing.has(key)) continue;
      const suffix = [c && colorAttr?.values.find((x) => x.id === c)?.slug, s && sizeAttr?.values.find((x) => x.id === s)?.slug].filter(Boolean).join('-').toUpperCase();
      added.push({ sku: suffix ? `${v.sku}-${suffix}` : v.sku, price: '', costPrice: '', attributeValueIds: ids, isActive: true, lowStockThreshold: 5 });
    }
    if (!added.length) toast.info('All selected combinations already exist');
    set('variants', [...v.variants, ...added]);
  }

  async function save() {
    setSaving(true);
    setErrors({});
    const body = {
      name: v.name, slug: v.slug || undefined, sku: v.sku, shortDescription: v.shortDescription || null, description: v.description || null,
      categoryId: v.categoryId, brandId: v.brandId || null, regularPrice: v.regularPrice, sellingPrice: v.sellingPrice, status: v.status,
      isFeatured: v.isFeatured, isNewArrival: v.isNewArrival, isBestSeller: v.isBestSeller,
      tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean), seoTitle: v.seoTitle || null, seoDescription: v.seoDescription || null,
      images: v.images,
      variants: v.variants.map((r) => ({ id: r.id, sku: r.sku, price: r.price || null, ...(r.id ? {} : { costPrice: r.costPrice || '0' }), attributeValueIds: r.attributeValueIds, isActive: r.isActive, lowStockThreshold: r.lowStockThreshold })),
    };
    try {
      if (id) {
        await api.put(`/products/${id}`, body);
        toast.success('Product saved');
        void qc.invalidateQueries({ queryKey: ['admin-product', id] });
      } else {
        const p = await api.post<{ id: string }>('/products', body);
        toast.success('Product created — add opening stock from Inventory');
        router.replace(`/admin/products/${p.id}`);
      }
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (e) {
      if (e instanceof ApiError) setErrors(Object.fromEntries(Object.entries(e.fieldErrors).map(([k, m]) => [k, m[0]!])));
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const editable = can(id ? 'products.update' : 'products.create');
  return (
    <div>
      <PageHeader
        back={<Link href="/admin/products" className="text-sm text-muted-foreground hover:text-foreground">← Products</Link>}
        title={id ? v.name || 'Edit product' : 'New product'}
        actions={
          <>
            {id && can('products.delete') && (
              <ConfirmButton variant="outline" destructive title="Delete this product?" description="It will be hidden from the store. Order history is kept." confirmLabel="Delete" onConfirm={async () => { await api.delete(`/products/${id}`); toast.success('Product deleted'); router.replace('/admin/products'); }}>
                Delete
              </ConfirmButton>
            )}
            {id && <Link href={`/product/${v.slug}`} target="_blank" className="text-sm underline">View in store ↗</Link>}
            {id && can('orders.manage') && <Button variant="outline" onClick={() => setSaleOpen(true)}>Record sale</Button>}
            <Button onClick={save} disabled={saving || !editable}>{saving ? 'Saving…' : 'Save product'}</Button>
          </>
        }
      />
      {id && <ManualSaleDialog open={saleOpen} onOpenChange={setSaleOpen} productId={id} />}
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card title="Basic information">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Name" error={errors.name} className="sm:col-span-2"><Input id="name" value={v.name} onChange={(e) => set('name', e.target.value)} /></FormField>
              <FormField id="sku" label="Base SKU" error={errors.sku}><Input id="sku" value={v.sku} onChange={(e) => set('sku', e.target.value.toUpperCase())} /></FormField>
              <FormField id="slug" label="URL slug" hint="Leave empty to generate from the name" error={errors.slug}><Input id="slug" value={v.slug} onChange={(e) => set('slug', e.target.value.toLowerCase())} /></FormField>
              <FormField id="short" label="Short description" className="sm:col-span-2"><Textarea id="short" rows={2} maxLength={500} value={v.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} /></FormField>
              <FormField id="desc" label="Full description" hint="Basic HTML allowed (paragraphs, lists, bold)." className="sm:col-span-2"><Textarea id="desc" rows={6} value={v.description} onChange={(e) => set('description', e.target.value)} /></FormField>
            </div>
          </Card>
          <Card title="Images">
            <ImageManager value={v.images} onChange={(imgs) => set('images', imgs)} colors={usedColors} />
          </Card>
          <Card title="Variants" description="Each variant has its own SKU, optional price override and stock. Generate combinations, then adjust.">
            {(sizeAttr || colorAttr) && (
              <div className="space-y-3 rounded-md bg-muted/40 p-3">
                {sizeAttr && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="w-14 text-xs text-muted-foreground">Sizes</span>
                    {sizeAttr.values.map((s) => (
                      <button key={s.id} type="button" aria-pressed={pickSizes.includes(s.id)} onClick={() => setPickSizes((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id]))} className={cn('h-7 rounded border px-2 text-xs', pickSizes.includes(s.id) ? 'border-foreground bg-foreground text-background' : 'bg-background')}>{s.value}</button>
                    ))}
                    {canManageCatalog && (
                      <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); void addValues(sizeAttr, newSize, (ids) => setPickSizes((p) => [...new Set([...p, ...ids])]), () => setNewSize('')); }}>
                        <Input aria-label="New sizes" className="h-7 w-36 text-xs" placeholder="New size e.g. 38, 39, 40" value={newSize} onChange={(e) => setNewSize(e.target.value)} />
                        <Button type="submit" size="sm" variant="outline" className="h-7" disabled={!newSize.trim()}>Add</Button>
                      </form>
                    )}
                  </div>
                )}
                {colorAttr && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="w-14 text-xs text-muted-foreground">Colours</span>
                    {colorAttr.values.map((c) => (
                      <button key={c.id} type="button" aria-pressed={pickColors.includes(c.id)} onClick={() => setPickColors((p) => (p.includes(c.id) ? p.filter((x) => x !== c.id) : [...p, c.id]))} className={cn('flex h-7 items-center gap-1.5 rounded border px-2 text-xs', pickColors.includes(c.id) ? 'border-foreground ring-1 ring-foreground' : 'bg-background')}>
                        <span className="size-3 rounded-full border" style={{ background: c.swatch ?? undefined }} />{c.value}
                      </button>
                    ))}
                    {canManageCatalog && (
                      <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); void addValues(colorAttr, newColor, (ids) => setPickColors((p) => [...new Set([...p, ...ids])]), () => setNewColor('')); }}>
                        <Input aria-label="New colours" className="h-7 w-36 text-xs" placeholder="New colour e.g. Maroon" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
                        <Button type="submit" size="sm" variant="outline" className="h-7" disabled={!newColor.trim()}>Add</Button>
                      </form>
                    )}
                  </div>
                )}
                <Button type="button" size="sm" variant="outline" onClick={generate}><Wand2 className="size-3.5" /> Generate variants</Button>
              </div>
            )}
            {errors.variants && <p className="text-xs text-destructive">{errors.variants}</p>}
            {v.variants.length === 0 ? (
              <p className="text-sm text-muted-foreground">No variants yet. Generate them above, or <button type="button" className="underline" onClick={() => set('variants', [{ sku: v.sku || 'SKU', price: '', costPrice: '', attributeValueIds: [], isActive: true, lowStockThreshold: 5 }])}>add a single default variant</button>.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-2 pr-2 font-normal">Variant</th><th className="pr-2 font-normal">SKU</th><th className="pr-2 font-normal">Price override</th><th className="pr-2 font-normal">Unit cost</th><th className="pr-2 font-normal">Low-stock at</th><th className="pr-2 font-normal">Active</th><th /></tr></thead>
                  <tbody>
                    {v.variants.map((r, i) => {
                      const upd = (patch: Partial<VariantRow>) => set('variants', v.variants.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                      return (
                        <tr key={r.id ?? i} className="border-t">
                          <td className="py-2 pr-2">{r.attributeValueIds.map((a) => valueName.get(a)).join(' / ') || 'Default'}</td>
                          <td className="pr-2"><Input aria-label="SKU" className="h-7 w-40" value={r.sku} onChange={(e) => upd({ sku: e.target.value.toUpperCase() })} /></td>
                          <td className="pr-2"><Input aria-label="Price override" className="h-7 w-24" inputMode="decimal" placeholder={v.sellingPrice || '—'} value={r.price} onChange={(e) => upd({ price: e.target.value })} /></td>
                          <td className="pr-2">{r.id ? <span className="text-xs text-muted-foreground">from stock</span> : <Input aria-label="Unit cost" className="h-7 w-24" inputMode="decimal" placeholder="0" value={r.costPrice} onChange={(e) => upd({ costPrice: e.target.value })} />}</td>
                          <td className="pr-2"><Input aria-label="Low stock threshold" className="h-7 w-16" type="number" min={0} value={r.lowStockThreshold} onChange={(e) => upd({ lowStockThreshold: Number(e.target.value) })} /></td>
                          <td className="pr-2"><Switch checked={r.isActive} onCheckedChange={(c) => upd({ isActive: c })} aria-label="Active" /></td>
                          <td><button type="button" aria-label="Remove variant" onClick={() => set('variants', v.variants.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-muted-foreground">Removing a variant that has sales history deactivates it instead of deleting it.</p>
              </div>
            )}
          </Card>
          <Card title="Search engine listing">
            <FormField id="seoTitle" label="SEO title"><Input id="seoTitle" maxLength={80} value={v.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} placeholder={v.name} /></FormField>
            <FormField id="seoDesc" label="SEO description"><Textarea id="seoDesc" rows={2} maxLength={200} value={v.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} /></FormField>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Status">
            <NativeSelect aria-label="Status" className="w-full" value={v.status} onChange={(e) => set('status', e.target.value as ProductFormValue['status'])}>
              <option value="DRAFT">Draft — hidden</option><option value="ACTIVE">Active — visible in store</option><option value="ARCHIVED">Archived</option>
            </NativeSelect>
            {(['isFeatured', 'isNewArrival', 'isBestSeller'] as const).map((k) => (
              <label key={k} className="flex items-center justify-between text-sm">{{ isFeatured: 'Featured', isNewArrival: 'New arrival', isBestSeller: 'Best seller' }[k]}<Switch checked={v[k]} onCheckedChange={(c) => set(k, c)} /></label>
            ))}
          </Card>
          <Card title="Pricing">
            <FormField id="regular" label="Regular price (৳)" error={errors.regularPrice}><Input id="regular" inputMode="decimal" value={v.regularPrice} onChange={(e) => set('regularPrice', e.target.value)} /></FormField>
            <FormField id="selling" label="Selling price (৳)" error={errors.sellingPrice} hint="Lower than regular to show a discount."><Input id="selling" inputMode="decimal" value={v.sellingPrice} onChange={(e) => set('sellingPrice', e.target.value)} /></FormField>
          </Card>
          <Card title="Organisation">
            <FormField id="cat" label="Category" error={errors.categoryId}>
              <NativeSelect id="cat" className="w-full" value={v.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
                <option value="">Select category</option>
                {categoryOptions(cats).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </NativeSelect>
            </FormField>
            <FormField id="brand" label="Brand">
              <NativeSelect id="brand" className="w-full" value={v.brandId} onChange={(e) => set('brandId', e.target.value)}>
                <option value="">No brand</option>
                {brands?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </NativeSelect>
            </FormField>
            <FormField id="tags" label="Tags" hint="Comma separated, used by search"><Input id="tags" value={v.tags} onChange={(e) => set('tags', e.target.value)} /></FormField>
          </Card>
        </div>
      </div>
    </div>
  );
}
