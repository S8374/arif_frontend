import {
  CategoryItem,
  HomeSection,
  MarqueeItem,
  NavbarItem,
  OrderRecord,
  Product,
  SiteConfig,
  SlideItem,
  UserActivityItem,
} from "@/types/ecommerce";

export interface AdminCoupon {
  id: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  isActive: boolean;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  phone?: string | null;
  firstName: string;
  lastName: string;
  displayName?: string | null;
  address?: string | null;
  role: "admin" | "user";
  status: string;
  lastLoginAt?: string | null;
  createdAt: string;
  _count: {
    orders: number;
    activities: number;
    deviceSessions: number;
  };
}

export interface AdminQuestionRecord {
  id: string;
  productId: string;
  question: string;
  answer?: string | null;
  createdAt: string;
  product?: { id: string; name: string; slug: string };
  user?: { id: string; displayName?: string | null; firstName: string } | null;
}

export interface AdminReviewRecord {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
  product?: { id: string; name: string; slug: string; image: string };
}

export interface AdminOverviewData {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    deliveredRevenue: number;
    totalProducts: number;
    activeProducts: number;
    totalCategories: number;
    totalUsers: number;
    guestDeviceCount: number;
  };
  siteConfig: SiteConfig;
  navbarItems: NavbarItem[];
  allNavbarItems: NavbarItem[];
  marquees: MarqueeItem[];
  heroSlides: SlideItem[];
  sections: HomeSection[];
  categories: CategoryItem[];
  products: Product[];
  orders: OrderRecord[];
  coupons: AdminCoupon[];
  users: AdminUserRecord[];
  questions: AdminQuestionRecord[];
  reviews: AdminReviewRecord[];
  recentActivities: Array<
    UserActivityItem & {
      user?: {
        id: string;
        displayName?: string | null;
        firstName: string;
        email: string;
      } | null;
    }
  >;
}

export async function readImageFileAsDataUrl(file: File): Promise<string> {
  if (file.size > 1_200_000) {
    throw new Error("ইমেজ ফাইল ১.২ MB এর কম হতে হবে");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("ইমেজ পড়া যায়নি"));
    };
    reader.onerror = () => reject(new Error("ইমেজ আপলোড ব্যর্থ হয়েছে"));
    reader.readAsDataURL(file);
  });
}
