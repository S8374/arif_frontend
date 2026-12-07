import fs from 'node:fs';
import path from 'node:path';

/** Seeds one in-stock product through the real admin API and records it for the tests. */
export default async function globalSetup() {
  const API = 'http://localhost:4200/api/v1';
  const json = async (res: Response) => {
    const body = await res.json();
    if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body)}`);
    return body.data;
  };
  const login = await json(await fetch(`${API}/auth/admin/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'admin@example.com', password: 'Admin!Dev12345' }) }));
  const auth = { 'content-type': 'application/json', authorization: `Bearer ${login.accessToken}` };
  const post = (p: string, body: unknown) => fetch(`${API}${p}`, { method: 'POST', headers: auth, body: JSON.stringify(body) }).then(json);

  const tag = Date.now().toString(36);
  // Storefront listings only show products with images, so upload a real one.
  const form = new FormData();
  form.append('files', new Blob([fs.readFileSync(path.resolve('src/app/icon.png'))], { type: 'image/png' }), 'e2e.png');
  const [image] = await json(await fetch(`${API}/uploads`, { method: 'POST', headers: { authorization: auth.authorization }, body: form }));
  const attrs = await json(await fetch(`${API}/categories/attributes`));
  const sizes = attrs.find((a: { slug: string }) => a.slug === 'size').values;
  const m = sizes.find((v: { value: string }) => v.value === 'M');
  const l = sizes.find((v: { value: string }) => v.value === 'L');
  const category = await post('/categories', { name: `E2E Tees ${tag}` });
  const product = await post('/products', {
    name: `E2E Oxford Tee ${tag}`, sku: `E2E-${tag}`.toUpperCase(), categoryId: category.id, regularPrice: '1200', sellingPrice: '990', status: 'ACTIVE', isNewArrival: true,
    images: [{ url: image.url }],
    variants: [{ sku: `E2E-${tag}-M`.toUpperCase(), attributeValueIds: [m.id] }, { sku: `E2E-${tag}-L`.toUpperCase(), attributeValueIds: [l.id] }],
  });
  const detail = await json(await fetch(`${API}/products/admin/${product.id}`, { headers: auth }));
  const warehouses = await json(await fetch(`${API}/inventory/warehouses`, { headers: auth }));
  const wh = warehouses.find((w: { isDefault: boolean }) => w.isDefault);
  for (const v of detail.variants) await post('/inventory/adjustments', { variantId: v.id, warehouseId: wh.id, type: 'OPENING', quantity: 20, unitCost: '400' });

  fs.writeFileSync(path.resolve('e2e', '.fixture.json'), JSON.stringify({ productName: product.name, slug: product.slug, categorySlug: category.slug }));
}
