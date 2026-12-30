"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import axios from "axios";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import type { ServerPublicStoreData } from "@/lib/server-store-data";
import {
  DEFAULT_SEARCH_FILTERS,
  SearchFilterState,
} from "@/lib/smartRecommendations";
import {
  CartItem,
  CategoryItem,
  HomeSection,
  MarqueeItem,
  NavbarItem,
  OrderRecord,
  Product,
  SiteConfig,
  SlideItem,
  UserActivityItem,
  UserProfile,
  WishlistRecord,
} from "@/types/ecommerce";

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  id: "default",
  brandName: "SMRI Atelier",
  brandSubtitle: "Modest & Luxury",
  siteTitle: "",
  logoUrl: "/brand-logo.png",
  faviconUrl: "/brand-logo.png",
  primaryColor: "#023F2F",
  accentColor: "#CD9D3B",
  categoryBandColor: "#436658",
  categoryBandTitle: "Shop By Category",
  showMarquee: true,
  deliveryFeeInsideDhaka: 70,
  deliveryFeeOutsideDhaka: 130,
  freeDeliveryThreshold: 2500,
  isFreeDeliveryAll: false,
  hotline: "+880 1800-000000",
  whatsappNumber: "+8801800000000",
  messengerUrl: "https://m.me/",
  email: "support@smri-atelier.com",
  address: "Dhaka, Bangladesh (All Over Bangladesh Delivery)",
  facebookUrl: "https://facebook.com",
  instagramUrl: "https://instagram.com",
  youtubeUrl: "https://youtube.com",
  footerAbout:
    "Handcrafted Dubai Cherry Abayas, Sabiha Gown Borka & Luxury Ladies Bags across Bangladesh.",
  footerCopyright: "Copyright © 2026 SMRI Atelier • All rights reserved.",
  footerSubtext: "Modest Couture & Luxury Handbags in Bangladesh",
  paymentMethods: [
    "bKash",
    "Nagad",
    "Rocket",
    "VISA",
    "Mastercard",
    "Cash on Delivery",
  ],
  trustFeatures: [
    {
      icon: "Truck",
      title: "Fast Delivery",
      subtitle: "All Bangladesh cash on delivery",
    },
    {
      icon: "RotateCcw",
      title: "7-Day Exchange",
      subtitle: "Easy size & defect exchange policy",
    },
    {
      icon: "ShieldCheck",
      title: "100% Authentic",
      subtitle: "Original Dubai Cherry & export fabrics",
    },
    {
      icon: "Headphones",
      title: "24/7 Support",
      subtitle: "Dedicated WhatsApp & phone care",
    },
  ],
};

export interface BootstrapState {
  siteConfig: SiteConfig;
  navbarItems: NavbarItem[];
  marquees: MarqueeItem[];
  heroSlides: SlideItem[];
  categories: CategoryItem[];
  sections: HomeSection[];
  products: Product[];
  cart: CartItem[];
  wishlist: WishlistRecord[];
  orders: OrderRecord[];
  activities: UserActivityItem[];
  user: UserProfile | null;
  deviceId: string | null;
}

export type ToastVariant = "success" | "error" | "info";

export interface ToastNotification {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface StoreContextType extends BootstrapState {
  isBootstrapping: boolean;
  isSessionLoading: boolean;
  sessionNetworkError: boolean;
  bootstrapError: string | null;
  retrySession: () => Promise<void>;
  toast: ToastNotification | null;
  toastMessage: string | null;
  showToast: (msg: string, variant?: ToastVariant) => void;
  dismissToast: () => void;
  searchFilters: SearchFilterState;
  setSearchFilters: React.Dispatch<React.SetStateAction<SearchFilterState>>;
  resetSearchFilters: () => void;
  refreshBootstrap: () => Promise<void>;
  setCartState: React.Dispatch<React.SetStateAction<CartItem[]>>;
  setWishlistState: React.Dispatch<React.SetStateAction<WishlistRecord[]>>;
  setUserState: (user: UserProfile | null) => void;
  addOrderToState: (order: OrderRecord) => void;
  trackActivity: (payload: {
    actionType: UserActivityItem["actionType"];
    productId?: string;
    title: string;
    metadata?: Record<string, unknown>;
  }) => Promise<void>;
  getDeliveryFee: (zone: "dhaka" | "outside", subtotal: number) => number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const INITIAL_STATE: BootstrapState = {
  siteConfig: DEFAULT_SITE_CONFIG,
  navbarItems: [],
  marquees: [],
  heroSlides: [],
  categories: [],
  sections: [],
  products: [],
  cart: [],
  wishlist: [],
  orders: [],
  activities: [],
  user: null,
  deviceId: null,
};

function buildInitialState(
  initialPublicStore?: ServerPublicStoreData | null,
): BootstrapState {
  if (!initialPublicStore) return INITIAL_STATE;
  return {
    siteConfig: {
      ...DEFAULT_SITE_CONFIG,
      ...(initialPublicStore.siteConfig || {}),
    },
    navbarItems: Array.isArray(initialPublicStore.navbarItems)
      ? initialPublicStore.navbarItems
      : [],
    marquees: Array.isArray(initialPublicStore.marquees)
      ? initialPublicStore.marquees
      : [],
    heroSlides: Array.isArray(initialPublicStore.heroSlides)
      ? initialPublicStore.heroSlides
      : [],
    categories: Array.isArray(initialPublicStore.categories)
      ? initialPublicStore.categories
      : [],
    sections: Array.isArray(initialPublicStore.sections)
      ? initialPublicStore.sections
      : [],
    products: Array.isArray(initialPublicStore.products)
      ? initialPublicStore.products
      : [],
    cart: [],
    wishlist: [],
    orders: [],
    activities: [],
    user: null,
    deviceId: null,
  };
}

export function StoreProvider({
  children,
  initialPublicStore = null,
}: {
  children: React.ReactNode;
  initialPublicStore?: ServerPublicStoreData | null;
}) {
  const pathname = usePathname();
  const hasServerStore = Boolean(
    initialPublicStore && initialPublicStore.siteConfig,
  );
  const [state, setState] = useState<BootstrapState>(() =>
    buildInitialState(initialPublicStore),
  );
  const [isBootstrapping, setIsBootstrapping] = useState(!hasServerStore);
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  const [sessionNetworkError, setSessionNetworkError] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [searchFilters, setSearchFilters] = useState<SearchFilterState>(
    DEFAULT_SEARCH_FILTERS,
  );
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);

  const resetSearchFilters = useCallback(() => {
    setSearchFilters(DEFAULT_SEARCH_FILTERS);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (msg: string, variant: ToastVariant = "success") => {
      const cleanMsg = msg.trim();
      if (!cleanMsg) return;
      toastIdRef.current += 1;
      setToast({
        id: toastIdRef.current,
        message: cleanMsg,
        variant,
      });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3600);
    },
    [],
  );

  const applyDynamicTheme = useCallback(
    (cfg: SiteConfig) => {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      if (cfg.primaryColor) {
        root.style.setProperty("--color-primary", cfg.primaryColor);
      }
      if (cfg.accentColor) {
        root.style.setProperty("--color-accent", cfg.accentColor);
      }
      if (cfg.categoryBandColor) {
        root.style.setProperty("--color-band", cfg.categoryBandColor);
      }

      // Live browser tab title update across all routes
      const brand = (cfg.brandName || "SMRI Atelier").trim();
      const customHomeTitle = (cfg.siteTitle || "").trim();
      const defaultHomeTitle =
        customHomeTitle ||
        (cfg.brandSubtitle?.trim()
          ? `${brand} | ${cfg.brandSubtitle.trim()}`
          : brand);

      const routePrefixMap: Record<string, string> = {
        "/shop": "All Products Catalog",
        "/wishlist": "My Wishlist",
        "/account": "My Account Dashboard",
        "/dashboard": "My Account Dashboard",
        "/admin": "Admin Control Center",
        "/login": "Sign In or Create Account",
        "/sign-in": "Sign In or Create Account",
      };

      const applyTitleForRoute = () => {
        if (!pathname || pathname === "/") {
          document.title = defaultHomeTitle;
        } else if (routePrefixMap[pathname]) {
          document.title = `${routePrefixMap[pathname]} | ${brand}`;
        } else if (pathname.startsWith("/review/")) {
          document.title = `Submit Verified Product Review | ${brand}`;
        } else {
          const cur = document.title || "";
          const sepIdx = cur.lastIndexOf(" | ");
          const prefix = sepIdx > 0 ? cur.slice(0, sepIdx) : "";
          if (prefix && cur !== defaultHomeTitle) {
            document.title = `${prefix} | ${brand}`;
          }
        }
      };

      applyTitleForRoute();
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(applyTitleForRoute);
      }

      // Live browser favicon update only when href changes (avoid tearing down & re-fetching)
      const faviconTarget = `/api/favicon?v=${encodeURIComponent(
        cfg.updatedAt || `${Date.now()}`,
      )}`;
      const currentIcon = document.head.querySelector('link[rel="icon"]');
      if (currentIcon?.getAttribute("href") === faviconTarget) {
        return;
      }

      const existingIcons = document.head.querySelectorAll(
        'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
      );
      existingIcons.forEach((el) => el.remove());

      (["icon", "shortcut icon", "apple-touch-icon"] as const).forEach(
        (rel) => {
          const link = document.createElement("link");
          link.rel = rel;
          link.href = faviconTarget;
          document.head.appendChild(link);
        },
      );
    },
    [pathname],
  );

  // Re-sync live browser title & favicon whenever route changes client-side
  useEffect(() => {
    if (!isBootstrapping) {
      applyDynamicTheme(state.siteConfig);
    }
  }, [pathname, isBootstrapping, state.siteConfig, applyDynamicTheme]);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/store/v1/bootstrap");
      const data = res.data?.data;
      if (data) {
        const nextSiteConfig = {
          ...DEFAULT_SITE_CONFIG,
          ...(data.siteConfig || {}),
        };
        applyDynamicTheme(nextSiteConfig);
        setBootstrapError(null);
        setState({
          siteConfig: nextSiteConfig,
          navbarItems: Array.isArray(data.navbarItems) ? data.navbarItems : [],
          marquees: Array.isArray(data.marquees) ? data.marquees : [],
          heroSlides: Array.isArray(data.heroSlides) ? data.heroSlides : [],
          categories: Array.isArray(data.categories) ? data.categories : [],
          sections: Array.isArray(data.sections) ? data.sections : [],
          products: Array.isArray(data.products) ? data.products : [],
          cart: Array.isArray(data.cart) ? data.cart : [],
          wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
          orders: Array.isArray(data.orders) ? data.orders : [],
          activities: Array.isArray(data.activities) ? data.activities : [],
          user: data.user || null,
          deviceId: data.deviceId || null,
        });
      }
    } catch (err) {
      setBootstrapError(extractApiErrorMessage(err));
    } finally {
      setIsBootstrapping(false);
      setIsSessionLoading(false);
    }
  }, [applyDynamicTheme]);

  const fetchSessionWithRetry = useCallback(async () => {
    setSessionNetworkError(false);
    setIsSessionLoading(true);
    let lastWasAuthReject = false;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await axiosInstance.get("/store/v1/session", {
          timeout: 12000,
        });
        const session = res.data?.data;
        if (session) {
          setState((prev) => ({
            ...prev,
            cart: Array.isArray(session.cart) ? session.cart : [],
            wishlist: Array.isArray(session.wishlist)
              ? session.wishlist
              : [],
            orders: Array.isArray(session.orders) ? session.orders : [],
            activities: Array.isArray(session.activities)
              ? session.activities
              : [],
            user: session.user || null,
            deviceId: session.deviceId || null,
          }));
        }
        setSessionNetworkError(false);
        setIsSessionLoading(false);
        return;
      } catch (err) {
        if (
          axios.isAxiosError(err) &&
          (err.response?.status === 401 || err.response?.status === 403)
        ) {
          lastWasAuthReject = true;
          break;
        }
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        }
      }
    }

    if (!lastWasAuthReject) {
      setSessionNetworkError(true);
    }
    setIsSessionLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    if (hasServerStore) {
      applyDynamicTheme(state.siteConfig);
      void (async () => {
        if (!active) return;
        await fetchSessionWithRetry();
      })();

      return () => {
        active = false;
      };
    }

    axiosInstance
      .get("/store/v1/bootstrap", { timeout: 14000 })
      .then((res) => {
        if (!active) return;
        const data = res.data?.data;
        if (data) {
          const nextSiteConfig = {
            ...DEFAULT_SITE_CONFIG,
            ...(data.siteConfig || {}),
          };
          applyDynamicTheme(nextSiteConfig);
          setBootstrapError(null);
          setSessionNetworkError(false);
          setState({
            siteConfig: nextSiteConfig,
            navbarItems: Array.isArray(data.navbarItems)
              ? data.navbarItems
              : [],
            marquees: Array.isArray(data.marquees) ? data.marquees : [],
            heroSlides: Array.isArray(data.heroSlides) ? data.heroSlides : [],
            categories: Array.isArray(data.categories) ? data.categories : [],
            sections: Array.isArray(data.sections) ? data.sections : [],
            products: Array.isArray(data.products) ? data.products : [],
            cart: Array.isArray(data.cart) ? data.cart : [],
            wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
            orders: Array.isArray(data.orders) ? data.orders : [],
            activities: Array.isArray(data.activities) ? data.activities : [],
            user: data.user || null,
            deviceId: data.deviceId || null,
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setBootstrapError(extractApiErrorMessage(err));
        if (
          !axios.isAxiosError(err) ||
          !err.response ||
          err.response.status >= 500
        ) {
          setSessionNetworkError(true);
        }
      })
      .finally(() => {
        if (active) {
          setIsBootstrapping(false);
          setIsSessionLoading(false);
        }
      });
    return () => {
      active = false;
    };
    // Initial mount hydration only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCartState = useCallback<
    React.Dispatch<React.SetStateAction<CartItem[]>>
  >((updater) => {
    setState((prev) => ({
      ...prev,
      cart: typeof updater === "function" ? updater(prev.cart) : updater,
    }));
  }, []);

  const setWishlistState = useCallback<
    React.Dispatch<React.SetStateAction<WishlistRecord[]>>
  >((updater) => {
    setState((prev) => ({
      ...prev,
      wishlist:
        typeof updater === "function" ? updater(prev.wishlist) : updater,
    }));
  }, []);

  const setUserState = useCallback((user: UserProfile | null) => {
    setState((prev) => ({ ...prev, user }));
  }, []);

  const addOrderToState = useCallback((order: OrderRecord) => {
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));
  }, []);

  const trackActivity = useCallback(
    async (payload: {
      actionType: UserActivityItem["actionType"];
      productId?: string;
      title: string;
      metadata?: Record<string, unknown>;
    }) => {
      try {
        const res = await axiosInstance.post("/store/v1/activity", payload);
        const created = res.data?.data as UserActivityItem | undefined;
        if (created) {
          setState((prev) => ({
            ...prev,
            activities: [created, ...prev.activities].slice(0, 40),
          }));
        }
      } catch {
        // Non-blocking activity log
      }
    },
    [],
  );

  const getDeliveryFee = useCallback(
    (zone: "dhaka" | "outside", subtotal: number) => {
      const cfg = state.siteConfig;
      if (cfg.isFreeDeliveryAll) return 0;
      if (
        cfg.freeDeliveryThreshold > 0 &&
        subtotal >= cfg.freeDeliveryThreshold
      ) {
        return 0;
      }
      return zone === "dhaka"
        ? cfg.deliveryFeeInsideDhaka
        : cfg.deliveryFeeOutsideDhaka;
    },
    [state.siteConfig],
  );

  return (
    <StoreContext.Provider
      value={{
        ...state,
        isBootstrapping,
        isSessionLoading,
        sessionNetworkError,
        bootstrapError,
        retrySession: fetchSessionWithRetry,
        toast,
        toastMessage: toast?.message ?? null,
        showToast,
        dismissToast,
        searchFilters,
        setSearchFilters,
        resetSearchFilters,
        refreshBootstrap,
        setCartState,
        setWishlistState,
        setUserState,
        addOrderToState,
        trackActivity,
        getDeliveryFee,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}
