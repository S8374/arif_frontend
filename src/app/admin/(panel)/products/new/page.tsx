'use client';

import { EMPTY_PRODUCT, ProductEditor } from '@/features/admin/products/product-editor';

export default function NewProductPage() {
  return <ProductEditor initial={EMPTY_PRODUCT} />;
}
