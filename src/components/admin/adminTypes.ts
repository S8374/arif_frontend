import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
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

export interface AdminReviewInviteRecord {
  id: string;
  token: string;
  productId: string;
  customerName?: string | null;
  customerPhone?: string | null;
  note?: string | null;
  maxUses: number;
  usedCount: number;
  isRevoked: boolean;
  expiresAt: string;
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
  reviewInvites: AdminReviewInviteRecord[];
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

export interface ImageUploadOptions {
  maxWidth?: number;
  quality?: number;
  preservePng?: boolean;
}

async function compressImageForUpload(
  file: File,
  options: ImageUploadOptions = {},
): Promise<{ blob: Blob; filename: string }> {
  const maxWidth = options.maxWidth ?? 960;
  const quality = options.quality ?? 0.84;

  if (!file.type.startsWith("image/")) {
    throw new Error("শুধুমাত্র ইমেজ ফাইল (JPG, PNG, WebP, SVG) নির্বাচন করুন");
  }

  if (file.size > 12 * 1024 * 1024) {
    throw new Error("ইমেজ ফাইল ১২ MB এর কম হতে হবে");
  }

  // Keep vector SVG, ICO, or tiny images untouched
  if (
    file.type === "image/svg+xml" ||
    file.type === "image/x-icon" ||
    file.type === "image/vnd.microsoft.icon" ||
    file.type === "image/gif"
  ) {
    return { blob: file, filename: file.name };
  }

  if (typeof document === "undefined" || typeof Image === "undefined") {
    return { blob: file, filename: file.name };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("ইমেজ প্রসেস করা যায়নি"));
      el.src = objectUrl;
    });

    const scale =
      img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { blob: file, filename: file.name };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputMime =
      options.preservePng && file.type === "image/png"
        ? "image/png"
        : "image/webp";

    const compressedBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), outputMime, quality);
    });

    if (!compressedBlob || compressedBlob.size === 0) {
      return { blob: file, filename: file.name };
    }

    // If compressed PNG got larger than original, try WebP (still supports alpha cleanly)
    if (outputMime === "image/png" && compressedBlob.size > file.size) {
      const webpFallback = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/webp", 0.9);
      });
      if (webpFallback && webpFallback.size < compressedBlob.size) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
        return { blob: webpFallback, filename: `${baseName}.webp` };
      }
    }

    const ext = outputMime === "image/png" ? "png" : "webp";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return {
      blob: compressedBlob,
      filename: `${baseName}.${ext}`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Compresses and uploads one image to CDN-cached MediaAsset storage and returns its permanent URL. */
export async function uploadAdminImageFile(
  file: File,
  options: ImageUploadOptions = {},
): Promise<string> {
  const urls = await uploadAdminImageBatch([file], options);
  if (!urls[0]) {
    throw new Error("ইমেজ আপলোড ব্যর্থ হয়েছে");
  }
  return urls[0];
}

/** Compresses and batch-uploads multiple gallery images in a single request. */
export async function uploadAdminImageBatch(
  files: File[],
  options: ImageUploadOptions = {},
): Promise<string[]> {
  if (!files.length) return [];
  const prepared = await Promise.all(
    files.map((f) => compressImageForUpload(f, options)),
  );

  const formData = new FormData();
  for (const item of prepared) {
    formData.append("files", item.blob, item.filename);
  }

  try {
    const res = await axiosInstance.post("/admin/v1/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const uploaded: Array<{ url: string }> = res.data?.data?.files || [];
    const urls = uploaded.map((u) => u.url).filter(Boolean);
    if (urls.length === 0 && res.data?.data?.url) {
      return [String(res.data.data.url)];
    }
    return urls;
  } catch (err) {
    throw new Error(extractApiErrorMessage(err, "ইমেজ আপলোড ব্যর্থ হয়েছে"));
  }
}

/** Legacy alias backed by compressed CDN media upload. */
export async function readImageFileAsDataUrl(file: File): Promise<string> {
  return uploadAdminImageFile(file);
}
