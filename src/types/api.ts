/** Shapes returned by the REST API. Money is always a decimal string. */
export type Money = string;

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PageMeta & Record<string, unknown>;
}
export interface ApiFailure {
  success: false;
  error: { code: string; message: string; details?: unknown };
}
export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  description: string | null;
  parentId: string | null;
  children: CategoryNode[];
}

export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  category: { name: string; slug: string };
  regularPrice: Money;
  sellingPrice: Money;
  discountPercent: number;
  images: { url: string; alt: string | null }[];
  colors: { value: string; slug: string; swatch: string | null }[];
  rating: { average: number; count: number };
  inStock: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
}

export interface ProductOptionValue {
  id: string;
  value: string;
  slug: string;
  swatch: string | null;
}
export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string | null;
  description: string | null;
  category: { id: string; name: string; slug: string; parent: { name: string; slug: string } | null };
  brand: { name: string; slug: string } | null;
  regularPrice: Money;
  sellingPrice: Money;
  tags: string[];
  images: { url: string; alt: string | null; attributeValueId: string | null }[];
  rating: { average: number; count: number };
  seo: { title: string; description: string };
  options: { name: string; slug: string; values: ProductOptionValue[] }[];
  variants: { id: string; sku: string; price: Money; available: number; attributeValueIds: string[]; name: string }[];
}

export interface Facets {
  sizes: { value: string; slug: string }[];
  colors: { value: string; slug: string; swatch: string | null }[];
  price: { min: number; max: number };
}

export interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  linkUrl: string | null;
  ctaLabel: string | null;
}

export type HomeSection =
  | { id: string; type: 'HERO' | 'PROMO_BANNER'; title: string | null; subtitle: string | null; banners: Banner[] }
  | { id: string; type: 'CATEGORY_GRID'; title: string | null; subtitle: string | null; categories: CategoryNode[] }
  | { id: string; type: 'PRODUCT_CAROUSEL' | 'COLLECTION'; title: string | null; subtitle: string | null; config: { source?: string }; products: ProductCard[] }
  | { id: string; type: 'NEWSLETTER' | 'RICH_TEXT'; title: string | null; subtitle: string | null; config: { html?: string } };

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  children?: MenuItem[];
}

export interface SiteLayout {
  settings: {
    'general.siteName': string;
    'general.tagline': string;
    'general.logoUrl': string;
    'contact.email': string;
    'contact.phone': string;
    'contact.address': string;
    'social.links': { platform: string; url: string }[];
    'announcement.bar': { enabled: boolean; text: string; link?: string };
    'seo.defaultTitle': string;
    'seo.defaultDescription': string;
    'footer.about': string;
    'payment.codEnabled': boolean;
    'payment.sslcommerzEnabled': boolean;
  };
  menus: Record<string, MenuItem[]>;
}

export interface QuoteLine {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: Money;
  quantity: number;
  available: number;
  lineSubtotal: Money;
  discount: Money;
  lineTotal: Money;
}
export interface Quote {
  lines: QuoteLine[];
  problems: { variantId: string; reason: 'UNAVAILABLE' | 'OUT_OF_STOCK' | 'INSUFFICIENT_STOCK'; available?: number }[];
  coupon: { id: string; code: string } | null;
  couponError: string | null;
  subtotal: Money;
  discountTotal: Money;
  shippingFee: Money;
  shippingMethod: { id: string; name: string; estimatedDays: string | null } | null;
  shippingOptions: { id: string; name: string; fee: Money; estimatedDays: string | null }[];
  taxTotal: Money;
  taxInclusive: boolean;
  grandTotal: Money;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'READY_TO_SHIP' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED' | 'REFUNDED';
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED';
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'SSLCOMMERZ' | 'BKASH' | 'NAGAD' | 'BANK_TRANSFER' | 'CASH';

export interface OrderSummary {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  grandTotal: Money;
  amountPaid: Money;
  contactName: string;
  contactPhone: string;
  shipDistrict: string;
  placedAt: string;
  _count: { items: number };
}

export interface CustomerOrder {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  subtotal: Money;
  discountTotal: Money;
  shippingFee: Money;
  taxTotal: Money;
  grandTotal: Money;
  amountPaid: Money;
  couponCode: string | null;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  shipLine1: string;
  shipLine2: string | null;
  shipArea: string;
  shipDistrict: string;
  shippingMethodName: string | null;
  notes: string | null;
  placedAt: string;
  items: { id: string; productName: string; variantName: string; sku: string; imageUrl: string | null; unitPrice: Money; quantity: number; discount: Money; lineTotal: Money; variant: { product: { id: string; slug: string } } }[];
  statusHistory: { toStatus: OrderStatus; note: string | null; createdAt: string }[];
  shipments: { carrier: string | null; trackingNumber: string | null; status: string; shippedAt: string | null; deliveredAt: string | null }[];
}

export interface Address {
  id: string;
  label: string | null;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  area: string;
  district: string;
  postalCode: string | null;
  isDefault: boolean;
}

export interface Me {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  type: 'CUSTOMER' | 'STAFF';
  avatarUrl: string | null;
  customerId: string | null;
  employeeId: string | null;
  roles: { slug: string; name: string }[];
  isSuperAdmin: boolean;
  permissions: string[];
}
