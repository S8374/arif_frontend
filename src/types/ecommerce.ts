export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  date?: string;
  createdAt?: string;
  comment: string;
  verified?: boolean;
}

export interface ProductQuestionItem {
  id: string;
  productId: string;
  question: string;
  answer?: string | null;
  createdAt: string;
}

export interface ProductColor {
  name: string;
  hex: string;
  inStock?: boolean;
}

export interface ProductPackageOption {
  label: string;
  price: number;
}

export interface ProductSizeChart {
  title?: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface Product {
  id: string;
  slug?: string;
  name: string;
  category: string;
  categoryId?: string;
  categorySlug?: string;
  subcategory?: string;
  price: number;
  priceMax?: number | null;
  originalPrice?: number | null;
  discountPercentage?: number | null;
  image: string;
  images?: string[];
  rating?: number;
  reviewsCount?: number;
  isNew?: boolean;
  isFeatured?: boolean;
  isTopSelling?: boolean;
  inStock?: boolean;
  stockCount?: number;
  sku?: string | null;
  description?: string | null;
  shortHeadline?: string | null;
  bengaliHighlights?: string[];
  fabric?: string | null;
  colors?: ProductColor[];
  sizes?: string[];
  sizeLabel?: string;
  sizeChart?: ProductSizeChart | null;
  packageOptions?: ProductPackageOption[];
  viewerCount?: number;
  tags?: string[];
  features?: string[];
  specifications?: Record<string, string>;
  reviews?: ProductReview[];
  questions?: ProductQuestionItem[];
  isActive?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  displayEmail?: string;
  phone?: string | null;
  firstName?: string;
  lastName?: string;
  displayName?: string | null;
  address?: string | null;
  bio?: string | null;
  avatar?: string | null;
  avatarUrl?: string | null;
  role: "admin" | "user";
  status?: string;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string;
  sortOrder?: number;
  isActive?: boolean;
  showInStrip?: boolean;
  itemCount?: number;
  _count?: { products: number };
}

export interface SlideItem {
  id: string;
  layoutMode?: "split_text" | "image_only";
  title: string;
  subtitle: string;
  description: string;
  badge?: string | null;
  discountHighlight?: string | null;
  durationBadge?: string | null;
  buttonText: string;
  buttonLink: string;
  bgGradient: string;
  image?: string;
  imageUrl?: string;
  showcaseImages?: string[];
  imagePosition?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface NavbarItem {
  id: string;
  label: string;
  href: string;
  sortOrder: number;
  isVisible: boolean;
  isHighlighted: boolean;
  parentId?: string | null;
  children?: NavbarItem[];
}

export interface MarqueeItem {
  id: string;
  text: string;
  sortOrder: number;
  isActive: boolean;
}

export interface HomeSection {
  id: string;
  key: string;
  title: string;
  subtitle?: string | null;
  filterCategorySlug?: string | null;
  filterType: "all" | "isNew" | "isTopSelling" | "isFeatured" | "category";
  initialLimit: number;
  sortOrder: number;
  isVisible: boolean;
}

export interface TrustFeatureItem {
  icon: string;
  title: string;
  subtitle: string;
}

export interface SiteConfig {
  id: string;
  brandName: string;
  brandSubtitle: string;
  siteTitle?: string;
  logoUrl: string;
  faviconUrl?: string;
  primaryColor: string;
  accentColor: string;
  categoryBandColor: string;
  categoryBandTitle: string;
  showMarquee: boolean;
  deliveryFeeInsideDhaka: number;
  deliveryFeeOutsideDhaka: number;
  freeDeliveryThreshold: number;
  isFreeDeliveryAll: boolean;
  hotline: string;
  whatsappNumber: string;
  messengerUrl: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  footerAbout: string;
  footerCopyright: string;
  footerSubtext: string;
  paymentMethods: string[];
  trustFeatures?: TrustFeatureItem[];
  updatedAt?: string;
}

export interface CartItem {
  id?: string;
  productId?: string;
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string | null;
  selectedOption?: string;
  unitPrice?: number;
}

export interface WishlistRecord {
  id: string;
  productId: string;
  product: Product;
  createdAt: string;
}

export interface UserActivityItem {
  id: string;
  deviceId: string;
  userId?: string | null;
  actionType:
    | "VIEW_PRODUCT"
    | "ADD_TO_CART"
    | "REMOVE_FROM_CART"
    | "WISHLIST_ADD"
    | "WISHLIST_REMOVE"
    | "SEARCH"
    | "ORDER_PLACED"
    | "LOGIN"
    | "REGISTER";
  productId?: string | null;
  product?: {
    id: string;
    slug: string;
    name: string;
    image: string;
    price: number;
    originalPrice?: number | null;
  } | null;
  title: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  selectedSize?: string | null;
  selectedOption?: string | null;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  orderNote?: string | null;
  deliveryZone: string;
  deliveryFee: number;
  subtotal: number;
  discountAmount: number;
  grandTotal: number;
  couponCode?: string | null;
  paymentMethod: string;
  transactionId?: string | null;
  status:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  courierName?: string | null;
  items: OrderItemRecord[];
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  author: string;
  readTime: string;
  category: string;
}
