"use client";

import React, { Suspense, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  LayoutGrid,
  AlertTriangle,
  Eye,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  CheckCircle2,
  Heart,
  Ruler,
  HelpCircle,
  MessageSquare,
  X,
  Truck,
  RotateCcw,
  ShieldCheck,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import {
  buildUserInterestProfile,
  getSmartRecommendations,
} from "@/lib/smartRecommendations";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { TrustFeaturesBar } from "@/components/home/TrustFeaturesBar";
import { ProductCard } from "@/components/home/ProductCard";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  Product,
  ProductQuestionItem,
  ProductReview,
  ProductSizeChart,
} from "@/types/ecommerce";
import type { ServerProductDetailPayload } from "@/lib/server-store-data";

const QuickViewModal = dynamic(
  () =>
    import("@/components/home/QuickViewModal").then((m) => m.QuickViewModal),
  { ssr: false },
);

interface ProductDetailClientProps {
  id: string;
  initialData?: ServerProductDetailPayload | null;
}

interface ProductReviewTokenControlsProps {
  ratingValue: number;
  reviewCount: number;
  isReviewFormOpen: boolean;
  setIsReviewFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
  newReviewName: string;
  setNewReviewName: React.Dispatch<React.SetStateAction<string>>;
  newReviewRating: number;
  setNewReviewRating: React.Dispatch<React.SetStateAction<number>>;
  newReviewComment: string;
  setNewReviewComment: React.Dispatch<React.SetStateAction<string>>;
  isSubmittingReview: boolean;
  onSubmitReview: (e: React.FormEvent, tokenValue: string) => Promise<void>;
}

function ProductReviewTokenControls({
  ratingValue,
  reviewCount,
  isReviewFormOpen,
  setIsReviewFormOpen,
  newReviewName,
  setNewReviewName,
  newReviewRating,
  setNewReviewRating,
  newReviewComment,
  setNewReviewComment,
  isSubmittingReview,
  onSubmitReview,
}: ProductReviewTokenControlsProps) {
  const searchParams = useSearchParams();
  const reviewToken = (searchParams.get("reviewToken") || "").trim();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-10">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-0.5 text-[#CD9D3B]">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  reviewCount > 0 && i < Math.round(ratingValue || 5)
                    ? "fill-[#CD9D3B] text-[#CD9D3B]"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {reviewCount > 0
              ? `${Number(ratingValue).toFixed(1)} out of 5 (${reviewCount} reviews)`
              : "এখনো কোনো রিভিউ দেওয়া হয়নি"}
          </p>
        </div>

        <div className="hidden sm:block h-10 w-[1px] bg-gray-200" />

        {!reviewToken ? (
          <div className="px-4 py-2 rounded-lg bg-[#eff6f3] border border-[#023F2F]/15 text-[11px] font-semibold text-[#023F2F] inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#CD9D3B] shrink-0" />
            <span>
              শুধুমাত্র অ্যাডমিনের পাঠানো নির্ধারিত রিভিউ লিংকের মাধ্যমে ক্রেতারা রিভিউ দিতে পারবেন
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsReviewFormOpen((prev) => !prev)}
              className="px-5 py-2.5 rounded-xl bg-[#023F2F] hover:bg-[#01291f] text-white text-xs font-bold transition shadow-xs"
            >
              {isReviewFormOpen ? "Cancel review" : "Write Verified Review"}
            </button>
            <Link
              href={`/review/${encodeURIComponent(reviewToken)}`}
              className="px-3.5 py-2 rounded-xl border border-[#023F2F]/20 bg-[#eff6f3] hover:bg-[#e3efe9] text-[#023F2F] text-xs font-semibold transition"
            >
              Open review page
            </Link>
          </div>
        )}
      </div>

      {reviewToken && isReviewFormOpen && (
        <form
          onSubmit={(e) => onSubmitReview(e, reviewToken)}
          className="max-w-lg mx-auto p-5 rounded-xl border border-[#023F2F]/15 bg-[#f9fbfa] text-left space-y-4 shadow-2xs"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#023F2F]">
              <ShieldCheck className="w-4 h-4 text-[#CD9D3B] shrink-0" />
              ভেরিফায়েড রিভিউ লিংক অ্যাক্টিভ আছে
            </span>
            <span className="text-[11px] font-medium text-gray-500">
              Verified Purchase Review
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-800">
              Your Name *
            </label>
            <input
              type="text"
              required
              value={newReviewName}
              onChange={(e) => setNewReviewName(e.target.value)}
              placeholder="আপনার নাম লিখুন"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-900 focus:outline-none focus:border-[#023F2F]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-800">
              Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setNewReviewRating(starVal)}
                  className="p-1 rounded hover:scale-110 transition"
                  aria-label={`${starVal} star`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= newReviewRating
                        ? "fill-[#CD9D3B] text-[#CD9D3B]"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-800">
              Review Comment *
            </label>
            <textarea
              required
              rows={3}
              value={newReviewComment}
              onChange={(e) => setNewReviewComment(e.target.value)}
              placeholder="প্রোডাক্টের কোয়ালিটি, কাপড় ও ডেলিভারি সম্পর্কে আপনার মতামত জানান..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-900 focus:outline-none focus:border-[#023F2F]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmittingReview}
            className="px-5 py-2.5 rounded-xl bg-[#023F2F] hover:bg-[#01291f] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition"
          >
            {isSubmittingReview && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            <span>Submit Verified Review</span>
          </button>
        </form>
      )}
    </div>
  );
}

export function ProductDetailClient({
  id,
  initialData = null,
}: ProductDetailClientProps) {
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    setIsOrderDrawerOpen,
    wishlist,
  } = useCart();
  const {
    products: allStoreProducts,
    siteConfig,
    showToast,
    activities,
    cart,
    orders,
  } = useStore();
  const swatchSliderRef = useRef<HTMLDivElement>(null);

  const cachedProduct =
    allStoreProducts.find((p) => p.slug === id || p.id === id) || null;
  const [detailedProduct, setDetailedProduct] = useState<Product | null>(
    () => initialData?.product || null,
  );
  const [relatedList, setRelatedList] = useState<Product[]>(
    () => initialData?.relatedProducts || [],
  );
  const [topSellingList, setTopSellingList] = useState<Product[]>(
    () => initialData?.topSellingProducts || [],
  );
  const [loadedId, setLoadedId] = useState<string | null>(
    initialData?.product ? id : null,
  );
  const [selectedImageState, setSelectedImageState] = useState<{
    forId: string;
    url: string;
  } | null>(null);
  const [selectedSizeState, setSelectedSizeState] = useState<{
    forId: string;
    size: string;
  } | null>(null);
  const [selectedColorState, setSelectedColorState] = useState<{
    forId: string;
    name: string;
  } | null>(null);

  const product = detailedProduct || cachedProduct;
  const isLoadingDetail = loadedId !== id;
  const selectedImage =
    selectedImageState?.forId === id ? selectedImageState.url : "";
  const setSelectedImage = (url: string) =>
    setSelectedImageState({ forId: id, url });
  const selectedSize =
    selectedSizeState?.forId === id
      ? selectedSizeState.size
      : product?.sizes?.[0] || "৫২";
  const setSelectedSize = (size: string) =>
    setSelectedSizeState({ forId: id, size });
  const selectedColor =
    selectedColorState?.forId === id
      ? selectedColorState.name
      : product?.colors?.find((c) => c.inStock !== false)?.name ||
        product?.colors?.[0]?.name ||
        "";
  const setSelectedColor = (name: string) =>
    setSelectedColorState({ forId: id, name });
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState(1);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [openAccordions, setOpenAccordions] = useState<{
    desc: boolean;
    info: boolean;
    reviews: boolean;
    qna: boolean;
  }>({
    desc: true,
    info: false,
    reviews: Boolean(initialData?.product?.reviews?.length),
    qna: Boolean(initialData?.product?.questions?.length),
  });

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isAskQuestionOpen, setIsAskQuestionOpen] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [questionsList, setQuestionsList] = useState<ProductQuestionItem[]>(
    () => initialData?.product?.questions || [],
  );

  const [reviewsList, setReviewsList] = useState<ProductReview[]>(
    () => initialData?.product?.reviews || [],
  );
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(true);
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  React.useEffect(() => {
    if (product?.name && typeof document !== "undefined") {
      const brand = (siteConfig.brandName || "SMRI Atelier").trim();
      document.title = `${product.name} | ${brand}`;
    }
  }, [product?.name, siteConfig.brandName]);

  React.useEffect(() => {
    let active = true;

    axiosInstance
      .get(`/store/v1/products/${encodeURIComponent(id)}`)
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data;
        if (payload?.product) {
          setDetailedProduct(payload.product);
          setReviewsList(payload.product.reviews || []);
          setQuestionsList(payload.product.questions || []);
          setOpenAccordions((prev) => ({
            ...prev,
            reviews:
              prev.reviews ||
              (Array.isArray(payload.product.reviews) &&
                payload.product.reviews.length > 0),
            qna:
              prev.qna ||
              (Array.isArray(payload.product.questions) &&
                payload.product.questions.length > 0),
          }));
        }
        if (Array.isArray(payload?.relatedProducts)) {
          setRelatedList(payload.relatedProducts);
        }
        if (Array.isArray(payload?.topSellingProducts)) {
          setTopSellingList(payload.topSellingProducts);
        }
      })
      .catch(() => {
        // Fallback smoothly to cached store product if present
      })
      .finally(() => {
        if (active) setLoadedId(id);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (!product && isLoadingDetail) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <MobileNav
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        <div className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-6 aspect-[3/4] bg-gray-200 rounded-xl" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-7 bg-gray-200 rounded w-3/4" />
              <div className="h-6 bg-gray-200 rounded w-1/3" />
              <div className="h-24 bg-gray-100 rounded-xl" />
              <div className="h-11 bg-gray-200 rounded-lg" />
              <div className="h-11 bg-gray-200 rounded-lg" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
        <MobileNav
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-[#023F2F]">
            Product Not Found
          </h2>
          <p className="text-sm text-gray-500 mt-2 max-w-md">
            দুঃখিত, এই প্রোডাক্টটি পাওয়া যায়নি বা সাময়িকভাবে স্টক আউট রয়েছে।
          </p>
          <Link
            href="/"
            className="mt-6 h-10 px-6 inline-flex items-center bg-[#023F2F] text-white text-xs font-bold rounded-lg hover:bg-[#01291e] transition-colors"
          >
            Back to Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  const imagesList =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];
  const currentImage = selectedImage || product.image;

  const packageOptions =
    product.packageOptions && product.packageOptions.length > 0
      ? product.packageOptions
      : [{ label: "শুধু বোরকা", price: product.price }];
  const activeOption = packageOptions[selectedOptionIdx] || packageOptions[0];
  const currentPrice = activeOption?.price || product.price;
  const liveAvgRating =
    reviewsList.length > 0
      ? reviewsList.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
        reviewsList.length
      : Number(product.rating || 0) > 0
        ? Number(product.rating)
        : 0;
  const activeSizeChart: ProductSizeChart | null =
    product.sizeChart &&
    Array.isArray(product.sizeChart.headers) &&
    product.sizeChart.headers.length > 0 &&
    Array.isArray(product.sizeChart.rows) &&
    product.sizeChart.rows.length > 0
      ? product.sizeChart
      : null;

  const catalogForNav =
    allStoreProducts.length > 0 ? allStoreProducts : [product];
  const currentIndex = catalogForNav.findIndex((p) => p.id === product.id);
  const safeCurrentIdx = currentIndex >= 0 ? currentIndex : 0;
  const prevProduct =
    catalogForNav[
      (safeCurrentIdx - 1 + catalogForNav.length) % catalogForNav.length
    ];
  const nextProduct =
    catalogForNav[(safeCurrentIdx + 1) % catalogForNav.length];

  // Dynamically populate full swatch slider: current + same category first, then rest of active catalog
  const activeCatalog = catalogForNav.filter((p) => p.isActive !== false);
  const sameCategorySwatches = activeCatalog.filter(
    (p) => p.id !== product.id && p.category === product.category,
  );
  const otherSwatches = activeCatalog.filter(
    (p) => p.id !== product.id && p.category !== product.category,
  );
  const variantSwatches = [product, ...sameCategorySwatches, ...otherSwatches];

  const scrollSwatches = (dir: "left" | "right") => {
    const el = swatchSliderRef.current;
    if (!el) return;
    const distance = Math.max(200, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  // Activity + search + category personalized recommendations
  const recommendationPool = Array.from(
    new Map(
      [...relatedList, ...activeCatalog].map((item) => [item.id, item]),
    ).values(),
  );
  const interestProfile = buildUserInterestProfile({
    activities,
    products: activeCatalog,
    wishlist,
    cart,
    orders,
  });
  const smartRecommendations = getSmartRecommendations({
    products: recommendationPool,
    activities,
    wishlist,
    cart,
    orders,
    excludeProductId: product.id,
    anchorProduct: product,
    limit: 8,
  });

  const handleAddToCartOnly = () => {
    void addToCart(product, quantity, {
      selectedSize,
      ...(selectedColor ? { selectedColor } : {}),
      selectedOption: activeOption.label,
      unitPrice: currentPrice,
    });
  };

  const handleOrderNow = () => {
    void addToCart(product, quantity, {
      selectedSize,
      ...(selectedColor ? { selectedColor } : {}),
      selectedOption: activeOption.label,
      unitPrice: currentPrice,
    });
    setIsOrderDrawerOpen(true);
  };

  const cleanWa = (siteConfig.whatsappNumber || "+8801800000000").replace(
    /[^0-9]/g,
    "",
  );
  const whatsappMessage = encodeURIComponent(
    `আসসালামু আলাইকুম, আমি "${product.name}" অর্ডার করতে চাচ্ছি।\n${selectedColor ? `কালার: ${selectedColor}\n` : ""}সাইজ: ${selectedSize}\nসেট অপশন: ${activeOption.label}\nমূল্য: Tk ${currentPrice}`
  );

  const toggleAccordion = (key: "desc" | "info" | "reviews" | "qna") => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuestion = questionText.trim();
    if (!cleanQuestion || isSubmittingQuestion) return;
    setQuestionError(null);
    setIsSubmittingQuestion(true);
    try {
      const res = await axiosInstance.post(
        `/store/v1/products/${product.id}/questions`,
        { question: cleanQuestion },
      );
      const savedQuestion: ProductQuestionItem = res.data?.data || {
        id: `q-${Date.now()}`,
        productId: product.id,
        question: cleanQuestion,
        answer: null,
        createdAt: new Date().toISOString(),
      };
      setQuestionsList((prev) => [savedQuestion, ...prev]);
      setQuestionText("");
      setIsAskQuestionOpen(false);
      setOpenAccordions((prev) => ({ ...prev, qna: true }));
      showToast(
        "আপনার প্রশ্নটি সফলভাবে পাঠানো হয়েছে! অ্যাডমিন উত্তর দিলে এখানে দেখতে পাবেন।",
        "success",
      );
    } catch (err) {
      const msg = extractApiErrorMessage(err, "প্রশ্ন পাঠানো যায়নি");
      setQuestionError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent, tokenValue: string) => {
    e.preventDefault();
    if (
      !tokenValue ||
      !newReviewName.trim() ||
      !newReviewComment.trim() ||
      isSubmittingReview
    )
      return;
    setIsSubmittingReview(true);
    try {
      const res = await axiosInstance.post(
        `/store/v1/products/${product.id}/reviews`,
        {
          reviewToken: tokenValue,
          userName: newReviewName.trim(),
          rating: newReviewRating,
          comment: newReviewComment.trim(),
        },
      );
      const savedReview: ProductReview = res.data?.data || {
        id: `rev-${Date.now()}`,
        userName: newReviewName.trim(),
        rating: newReviewRating,
        date: "Just now",
        comment: newReviewComment.trim(),
        verified: true,
      };
      setReviewsList([savedReview, ...reviewsList]);
      setNewReviewName("");
      setNewReviewComment("");
      setIsReviewFormOpen(false);
      setOpenAccordions((prev) => ({ ...prev, reviews: true }));
      showToast("ধন্যবাদ! আপনার মূল্যবান রিভিউটি সফলভাবে যুক্ত হয়েছে।", "success");
    } catch (err) {
      showToast(
        extractApiErrorMessage(
          err,
          "রিভিউ জমা দেওয়া যায়নি বা লিংকের মেয়াদ শেষ হয়েছে",
        ),
        "error",
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141917] font-sans selection:bg-[#023F2F] selection:text-white w-full max-w-full overflow-x-clip">
      <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Breadcrumb Bar */}
      <div className="bg-[#f6f9f7] border-b border-gray-200/80 py-2.5 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs text-gray-500">
          <nav className="flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-[#023F2F] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link
              href="/#embroidery-borka"
              className="hover:text-[#023F2F] transition-colors"
            >
              {product.category}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[#023F2F] font-semibold truncate max-w-[180px] sm:max-w-md">
              {product.name}
            </span>
          </nav>

          <div className="flex items-center gap-1 text-gray-600 shrink-0">
            <Link
              href={`/product/${prevProduct.slug || prevProduct.id}`}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white hover:text-[#023F2F] transition-colors"
              title="Previous Product"
              aria-label="Previous Product"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <Link
              href="/#top-selling"
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white hover:text-[#023F2F] transition-colors"
              title="All Products"
              aria-label="All Products"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={`/product/${nextProduct.slug || nextProduct.id}`}
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white hover:text-[#023F2F] transition-colors"
              title="Next Product"
              aria-label="Next Product"
            >
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 w-full">
        {/* Balanced 2-Column Layout — Left Gallery & Right Controls align cleanly in height */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* LEFT COLUMN: Gallery (Sticky on desktop so both columns stay harmonious) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col-reverse sm:flex-row gap-3">
            {imagesList.length > 1 && (
              <div className="flex sm:flex-col gap-2 sm:w-18 md:w-20 overflow-x-auto sm:overflow-visible no-scrollbar shrink-0">
                {imagesList.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-16 h-20 sm:w-full sm:h-24 rounded-lg overflow-hidden border transition-all shrink-0 cursor-pointer ${
                      currentImage === img
                        ? "border-2 border-[#023F2F] ring-1 ring-[#023F2F]/30 opacity-100"
                        : "border-gray-200 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      targetWidth={140}
                      imageQuality={74}
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-[#f5f7f6] border border-gray-200/80">
              <SafeImage
                src={currentImage}
                alt={product.name}
                fill
                priority
                targetWidth={820}
                imageQuality={82}
                sizes="(max-width: 1024px) 100vw, 45vw"
                className={`object-cover ${
                  product.category.toLowerCase().includes("bag")
                    ? "object-center"
                    : "object-top"
                }`}
              />

              {product.discountPercentage && (
                <span className="absolute top-3 right-3 bg-[#CD9D3B] text-white text-xs font-bold h-6 px-2.5 rounded flex items-center justify-center shadow-xs z-10">
                  -{product.discountPercentage}%
                </span>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-3 left-3 w-9 h-9 flex items-center justify-center rounded-lg backdrop-blur-xs shadow-xs transition-colors cursor-pointer z-10 ${
                  wishlisted
                    ? "bg-[#023F2F] text-white"
                    : "bg-white/90 text-gray-600 hover:text-[#023F2F]"
                }`}
                aria-label="Toggle Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-white" : ""}`} />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Clean Product Details, Clean Swatch Switcher, Compact Trust Bar */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              {(product.sku || product.subcategory || product.fabric) && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-gray-500">
                  {product.subcategory && (
                    <span className="px-2 py-0.5 rounded bg-[#f4f7f5] text-[#023F2F]">
                      {product.subcategory}
                    </span>
                  )}
                  {product.fabric && (
                    <span className="px-2 py-0.5 rounded bg-[#fbf6ea] text-[#8a6318]">
                      {product.fabric}
                    </span>
                  )}
                  {product.sku && (
                    <span className="font-mono text-gray-400">
                      SKU: {product.sku}
                    </span>
                  )}
                </div>
              )}
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141917] leading-snug">
                {product.name}
              </h1>
              {reviewsList.length > 0 && (
                <a
                  href="#customer-reviews"
                  className="inline-flex items-center gap-2 pt-0.5 text-xs hover:underline"
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className={`w-3.5 h-3.5 ${
                          starIdx <= Math.round(liveAvgRating || 5)
                            ? "fill-[#CD9D3B] text-[#CD9D3B]"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-[#141917]">
                    {liveAvgRating.toFixed(1)}
                  </span>
                  <span className="text-gray-500">
                    ({reviewsList.length}টি ক্রেতা রিভিউ)
                  </span>
                </a>
              )}
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-2.5">
              {product.originalPrice && (
                <span className="text-sm sm:text-base text-gray-400 line-through font-medium">
                  Tk {product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="text-xl sm:text-2xl font-extrabold text-[#023F2F]">
                Tk {currentPrice.toLocaleString()}
              </span>
            </div>

            {/* Warning Notice */}
            <p className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 text-[#CD9D3B] shrink-0" />
              <span>অনুগ্রহ করে আগে সাইজ ও সেট অপশন সিলেক্ট করুন।</span>
            </p>

            {/* Full-Width Dynamic Color & Style Slider with Arrow Controls */}
            {variantSwatches.length > 1 && (
              <div className="space-y-2 pt-1 w-full min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-semibold text-gray-800 truncate">
                      আরো কালার ও স্টাইল অপশন:
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#eff6f3] text-[#023F2F] shrink-0">
                      {variantSwatches.length} টি
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollSwatches("left")}
                      aria-label="Previous styles"
                      className="w-7 h-7 rounded-lg border border-gray-200 bg-white hover:bg-[#eff6f3] hover:border-[#023F2F]/40 text-[#023F2F] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollSwatches("right")}
                      aria-label="Next styles"
                      className="w-7 h-7 rounded-lg border border-gray-200 bg-white hover:bg-[#eff6f3] hover:border-[#023F2F]/40 text-[#023F2F] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative group/swatch w-full">
                  <button
                    type="button"
                    onClick={() => scrollSwatches("left")}
                    aria-label="Scroll styles left"
                    className="hidden sm:flex absolute left-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-lg bg-white/95 border border-gray-200 shadow-md items-center justify-center text-[#023F2F] opacity-0 group-hover/swatch:opacity-100 hover:bg-[#023F2F] hover:text-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div
                    ref={swatchSliderRef}
                    className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-1 pr-2 w-full"
                  >
                    {variantSwatches.map((variant) => {
                      const isActive = variant.id === product.id;
                      return (
                        <Link
                          key={variant.id}
                          href={`/product/${variant.slug || variant.id}`}
                          title={`${variant.name} — Tk ${variant.price}`}
                          className={`group/item relative w-[68px] sm:w-[76px] rounded-xl overflow-hidden shrink-0 border-2 transition-all bg-white ${
                            isActive
                              ? "border-[#023F2F] ring-2 ring-[#023F2F]/20 shadow-xs"
                              : "border-gray-200 hover:border-[#023F2F]/60"
                          }`}
                        >
                          <div className="relative w-full aspect-[3/3.6] overflow-hidden bg-gray-100">
                            <SafeImage
                              src={variant.image}
                              alt={variant.name}
                              fill
                              targetWidth={160}
                              imageQuality={75}
                              sizes="76px"
                              className="object-cover object-top group-hover/item:scale-105 transition-transform duration-300"
                            />
                            {isActive && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-md bg-[#023F2F] text-white flex items-center justify-center shadow-xs">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <div className="px-1.5 py-1 bg-white border-t border-gray-100">
                            <p className="text-[10px] font-semibold text-gray-800 truncate leading-tight">
                              {variant.name}
                            </p>
                            <p className="text-[9px] font-bold text-[#023F2F] leading-tight">
                              Tk {variant.price.toLocaleString()}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollSwatches("right")}
                    aria-label="Scroll styles right"
                    className="hidden sm:flex absolute right-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-lg bg-white/95 border border-gray-200 shadow-md items-center justify-center text-[#023F2F] opacity-0 group-hover/swatch:opacity-100 hover:bg-[#023F2F] hover:text-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Color Options Selector */}
            {Array.isArray(product.colors) && product.colors.length > 0 && (
              <div className="space-y-2 pt-0.5">
                <span className="text-xs font-semibold text-gray-800 block">
                  কালার: {selectedColor}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => {
                    const isPicked = selectedColor === c.name;
                    const oos = c.inStock === false;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        disabled={oos}
                        onClick={() => setSelectedColor(c.name)}
                        className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isPicked
                            ? "border-[#023F2F] bg-[#eff6f3] text-[#023F2F] ring-1 ring-[#023F2F]/25"
                            : "border-gray-300 bg-white text-gray-700 hover:border-[#023F2F]"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex || "#023F2F" }}
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-800">
                  {product.sizeLabel || "লং সাইজ"}: {selectedSize}
                </span>
                {activeSizeChart && (
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-[11px] font-bold text-[#023F2F] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    <span>Size Chart</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes?.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`h-9 min-w-[48px] px-3.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      selectedSize === s
                        ? "bg-[#023F2F] text-white border-[#023F2F] shadow-2xs"
                        : "bg-white text-gray-700 border-gray-300 hover:border-[#023F2F]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Set / Package Option Selector */}
            {packageOptions.length > 0 && (
              <div className="space-y-2 pt-0.5">
                <span className="text-xs font-semibold text-gray-800 block">
                  সেট অপশন: {activeOption.label}
                </span>
                <div className="flex flex-wrap gap-2">
                  {packageOptions.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedOptionIdx(idx)}
                      className={`h-9 px-4 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        selectedOptionIdx === idx
                          ? "bg-[#023F2F] text-white border-[#023F2F] shadow-2xs"
                          : "bg-white text-gray-700 border-gray-300 hover:border-[#023F2F]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Live Viewers Counter */}
            <div className="flex items-center gap-1.5 text-xs text-gray-700 font-medium pt-0.5">
              <Eye className="w-4 h-4 text-[#023F2F]" />
              <span>{product.viewerCount || 44} People are viewing this right now</span>
            </div>

            {/* Quantity + Strict Uniform h-11 Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white h-10 px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center text-gray-700 hover:text-[#023F2F] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 flex items-center justify-center text-gray-700 hover:text-[#023F2F] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCartOnly}
                className="w-full h-11 bg-[#141917] hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
              >
                ADD TO CART
              </button>

              <button
                type="button"
                onClick={handleOrderNow}
                className="w-full h-11 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs sm:text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-[#CD9D3B]" />
                <span>অর্ডার করুন</span>
              </button>

              <a
                href={`https://wa.me/${cleanWa}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="w-full h-11 bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs sm:text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.453 3.484 1.328 5l-1.391 5.078 5.203-1.359c1.469.797 3.125 1.219 4.828 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.828 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.141-1.922-.094-.453-.141-1.047-.328-1.813-.656-3.219-1.391-5.313-4.641-5.469-4.859-.156-.219-1.313-1.734-1.313-3.313s.813-2.344 1.109-2.672c.297-.328.641-.406.859-.406s.438.016.625.016c.203 0 .484-.078.75.563.266.656.922 2.25 1 2.406.078.156.125.344.016.563-.109.219-.156.344-.313.531-.156.188-.328.422-.469.563-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.125.703-.094.188-.219.813-.953 1.031-1.281.219-.328.438-.281.734-.172.297.109 1.891.891 2.219 1.047.328.156.547.234.625.359.078.125.078.75-.172 1.453z" />
                </svg>
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* In Stock & Striped Availability Bar */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-[#023F2F]">
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-xs inline-block ${
                      product.inStock === false ? "bg-amber-500" : "bg-[#023F2F]"
                    }`}
                  />
                  {product.inStock === false
                    ? "Out of stock • Pre-order via WhatsApp"
                    : "In stock • Ready to ship"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuestionError(null);
                    setIsAskQuestionOpen(true);
                  }}
                  className="text-gray-700 hover:text-[#023F2F] inline-flex items-center gap-1 font-bold touch-manipulation cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  <span>Ask a Question</span>
                </button>
              </div>
              <div className="w-full h-2 rounded-md bg-gray-100 overflow-hidden">
                <div className="h-full w-full striped-stock-bar rounded-md" />
              </div>
            </div>

            {/* Clean Delivery Highlights Card */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-2.5 rounded-lg bg-[#f6f9f7] border border-gray-200/70 text-center space-y-1">
                <Truck className="w-4 h-4 text-[#023F2F] mx-auto" />
                <p className="text-[11px] font-bold text-[#141917]">24-72h Delivery</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#f6f9f7] border border-gray-200/70 text-center space-y-1">
                <RotateCcw className="w-4 h-4 text-[#CD9D3B] mx-auto" />
                <p className="text-[11px] font-bold text-[#141917]">7 Days Exchange</p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#f6f9f7] border border-gray-200/70 text-center space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#023F2F] mx-auto" />
                <p className="text-[11px] font-bold text-[#141917]">Original Fabric</p>
              </div>
            </div>

            {product.tags && product.tags.length > 0 && (
              <p className="text-[11px] text-gray-500 pt-1">
                Tags:{" "}
                <span className="text-gray-700 font-medium">
                  {product.tags.join(", ")}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* ACCORDION BARS */}
        <div className="mt-10 sm:mt-12 space-y-2.5">
          {/* Bar 1: Description */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleAccordion("desc")}
              className="w-full h-11 flex items-center justify-between bg-[#f4f7f5] hover:bg-[#e9efec] transition-colors text-left cursor-pointer"
            >
              <span className="px-4 text-xs sm:text-sm font-bold text-[#141917]">
                Description
              </span>
              <span className="w-11 h-11 bg-[#023F2F] text-white flex items-center justify-center shrink-0">
                {openAccordions.desc ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>

            {openAccordions.desc && (
              <div className="p-5 sm:p-6 bg-white text-xs sm:text-[13px] text-gray-700 space-y-3.5 leading-relaxed">
                <p className="font-bold text-[#023F2F] text-sm">
                  {product.name} 🌸
                </p>
                <p className="text-gray-700">{product.shortHeadline}</p>

                {product.bengaliHighlights && (
                  <ul className="list-disc pl-5 space-y-1 text-gray-700">
                    {product.bengaliHighlights.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                )}

                <div className="space-y-1 pt-1 font-semibold text-[#023F2F]">
                  {packageOptions.map((opt) => (
                    <p key={opt.label}>
                      🔹 {opt.label} : {opt.price.toLocaleString()} টাকা
                    </p>
                  ))}
                </div>

                <p className="text-gray-600 pt-1">{product.description}</p>
              </div>
            )}
          </div>

          {/* Bar 2: Additional information */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleAccordion("info")}
              className="w-full h-11 flex items-center justify-between bg-[#f4f7f5] hover:bg-[#e9efec] transition-colors text-left cursor-pointer"
            >
              <span className="px-4 text-xs sm:text-sm font-bold text-[#141917]">
                Additional information
              </span>
              <span className="w-11 h-11 bg-[#023F2F] text-white flex items-center justify-center shrink-0">
                {openAccordions.info ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>

            {openAccordions.info && (
              <div className="p-5 sm:p-6 bg-white">
                <table className="w-full max-w-2xl text-xs sm:text-sm border border-gray-200 rounded-lg overflow-hidden">
                  <tbody className="divide-y divide-gray-200">
                    {Object.entries({
                      ...(product.specifications || {}),
                      ...(product.fabric && !product.specifications?.Fabric
                        ? { Fabric: product.fabric }
                        : {}),
                      ...(product.sku && !product.specifications?.SKU
                        ? { SKU: product.sku }
                        : {}),
                      ...(product.sizes?.length &&
                      !product.specifications?.Sizes &&
                      !product.specifications?.["Lengths Available"]
                        ? {
                            [product.sizeLabel || "Sizes"]:
                              product.sizes.join(", "),
                          }
                        : {}),
                      ...(product.colors?.length &&
                      !product.specifications?.Colors
                        ? {
                            Colors: product.colors.map((c) => c.name).join(", "),
                          }
                        : {}),
                    }).map(([key, val], idx) => (
                      <tr
                        key={idx}
                        className={
                          idx % 2 === 0 ? "bg-[#f9fbfa]" : "bg-white"
                        }
                      >
                        <td className="py-2.5 px-4 font-bold text-[#023F2F] w-1/3">
                          {key}
                        </td>
                        <td className="py-2.5 px-4 text-gray-600">
                          {String(val)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Bar 3: Reviews */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleAccordion("reviews")}
              className="w-full h-11 flex items-center justify-between bg-[#f4f7f5] hover:bg-[#e9efec] transition-colors text-left cursor-pointer"
            >
              <span className="px-4 text-xs sm:text-sm font-bold text-[#141917]">
                Reviews ({reviewsList.length})
              </span>
              <span className="w-11 h-11 bg-[#023F2F] text-white flex items-center justify-center shrink-0">
                {openAccordions.reviews ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>

            {openAccordions.reviews && (
              <div className="p-5 sm:p-6 bg-white space-y-3">
                {reviewsList.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-lg border border-gray-100 bg-[#f9fbfa] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-gray-900 flex items-center gap-1.5">
                        <span>{rev.userName}</span>
                        {rev.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#023F2F]" />
                        )}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {rev.date}
                      </span>
                    </div>
                    <div className="flex text-[#CD9D3B]">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? "fill-[#CD9D3B]" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bar 4: Customer Questions & Admin Answers */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleAccordion("qna")}
              className="w-full h-11 flex items-center justify-between bg-[#f4f7f5] hover:bg-[#e9efec] transition-colors text-left cursor-pointer"
            >
              <span className="px-4 text-xs sm:text-sm font-bold text-[#141917] inline-flex items-center gap-2">
                <span>Questions &amp; Answers ({questionsList.length})</span>
              </span>
              <span className="w-11 h-11 bg-[#023F2F] text-white flex items-center justify-center shrink-0">
                {openAccordions.qna ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </span>
            </button>

            {openAccordions.qna && (
              <div className="p-5 sm:p-6 bg-white space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <p className="text-xs text-gray-600">
                    প্রোডাক্টের কাপড়, সাইজ বা ডেলিভারি নিয়ে প্রশ্ন থাকলে সরাসরি জিজ্ঞাসা করুন।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuestionError(null);
                      setIsAskQuestionOpen(true);
                    }}
                    className="h-8 px-3.5 rounded-lg bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    <span>নতুন প্রশ্ন করুন</span>
                  </button>
                </div>

                {questionsList.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">
                    এখনো কোনো প্রশ্ন করা হয়নি — প্রথম প্রশ্নটি করুন!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {questionsList.map((q) => (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-xl border border-gray-200/80 bg-[#f9fbfa] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-[#141917] flex items-start gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-[#CD9D3B] shrink-0 mt-0.5" />
                            <span>প্রশ্ন: {q.question}</span>
                          </p>
                          <span className="text-[10px] text-gray-400 shrink-0">
                            {new Date(q.createdAt).toLocaleDateString("en-GB")}
                          </span>
                        </div>

                        {q.answer ? (
                          <div className="ml-5 p-2.5 rounded-lg bg-[#eff6f3] border border-[#023F2F]/15 text-xs text-[#023F2F]">
                            <span className="font-bold">অ্যাডমিনের উত্তর: </span>
                            <span className="text-gray-800">{q.answer}</span>
                          </div>
                        ) : (
                          <p className="ml-5 text-[11px] font-medium text-amber-700">
                            উত্তর অপেক্ষমাণ — শীঘ্রই অ্যাডমিন উত্তর দেবেন
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* CENTERED CUSTOMER REVIEWS SECTION */}
        <section
          id="customer-reviews"
          className="mt-10 sm:mt-12 py-6 border-t border-b border-gray-100 text-center space-y-5 scroll-mt-24"
        >
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#023F2F]">
            Customer Reviews
          </h2>

          <Suspense
            fallback={
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-10">
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-0.5 text-[#CD9D3B]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          reviewsList.length > 0 && i < Math.round(liveAvgRating || 5)
                            ? "fill-[#CD9D3B] text-[#CD9D3B]"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {reviewsList.length > 0
                      ? `${liveAvgRating.toFixed(1)} out of 5 (${reviewsList.length} reviews)`
                      : "এখনো কোনো রিভিউ দেওয়া হয়নি"}
                  </p>
                </div>

                <div className="hidden sm:block h-10 w-[1px] bg-gray-200" />

                <div className="px-4 py-2 rounded-lg bg-[#eff6f3] border border-[#023F2F]/15 text-[11px] font-semibold text-[#023F2F] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#CD9D3B] shrink-0" />
                  <span>
                    শুধুমাত্র অ্যাডমিনের পাঠানো নির্ধারিত রিভিউ লিংকের মাধ্যমে ক্রেতারা রিভিউ দিতে পারবেন
                  </span>
                </div>
              </div>
            }
          >
            <ProductReviewTokenControls
              ratingValue={liveAvgRating}
              reviewCount={reviewsList.length}
              isReviewFormOpen={isReviewFormOpen}
              setIsReviewFormOpen={setIsReviewFormOpen}
              newReviewName={newReviewName}
              setNewReviewName={setNewReviewName}
              newReviewRating={newReviewRating}
              setNewReviewRating={setNewReviewRating}
              newReviewComment={newReviewComment}
              setNewReviewComment={setNewReviewComment}
              isSubmittingReview={isSubmittingReview}
              onSubmitReview={handleAddReview}
            />
          </Suspense>

          {reviewsList.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-left max-w-5xl mx-auto pt-2">
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl border border-gray-200/80 bg-[#f9fbfa] space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-gray-900 flex items-center gap-1.5 truncate">
                      <span className="truncate">{rev.userName}</span>
                      {rev.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#023F2F] shrink-0" />
                      )}
                    </span>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {rev.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#CD9D3B]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? "fill-[#CD9D3B]" : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PERSONALIZED ACTIVITY-AWARE & RELATED SUGGESTIONS */}
        {smartRecommendations.length > 0 && (
          <section className="mt-10 sm:mt-12">
            <div className="text-center mb-6 space-y-1.5">
              {interestProfile.hasSignals && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] text-[11px] font-bold border border-[#023F2F]/15">
                  <Sparkles className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  <span>আপনার সার্চ ও অ্যাক্টিভিটি অনুযায়ী সাজানো</span>
                </span>
              )}
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#023F2F] uppercase tracking-wider">
                You May Also Like
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
              {smartRecommendations.slice(0, 8).map((rec) => (
                <ProductCard
                  key={rec.product.id}
                  product={rec.product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              ))}
            </div>
          </section>
        )}

        <section className="mt-12 mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#023F2F] text-center mb-6 uppercase tracking-wider">
            Top Selling Collections
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {(topSellingList.length > 0 ? topSellingList : catalogForNav)
              .filter((p) => p.id !== product.id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              ))}
          </div>
        </section>
      </main>

      {/* Size Chart Modal */}
      {isSizeGuideOpen && activeSizeChart && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            onClick={() => setIsSizeGuideOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-lg bg-white rounded-2xl p-5 sm:p-6 shadow-2xl z-10">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h3 className="text-sm font-bold text-[#023F2F] flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#CD9D3B]" />
                  <span>{activeSizeChart.title || "সাইজ গাইড (Size Chart)"}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(false)}
                  className="text-gray-400 hover:text-gray-800 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 text-xs overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#eff6f3] text-[#023F2F] font-bold">
                    <tr>
                      {activeSizeChart.headers.map((header, hIdx) => (
                        <th key={hIdx} className="p-2.5 border-b border-gray-200 whitespace-nowrap">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {activeSizeChart.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#f9fbfa]">
                        {activeSizeChart.headers.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            className={`p-2.5 whitespace-nowrap ${
                              cIdx === 0 ? "font-bold text-[#023F2F]" : ""
                            }`}
                          >
                            {row[cIdx] || "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {activeSizeChart.note && (
                <p className="mt-3 text-[11px] text-gray-600 bg-[#f9fbfa] border border-gray-200 rounded-lg px-3 py-2 leading-relaxed">
                  {activeSizeChart.note}
                </p>
              )}
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="mt-5 w-full h-10 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ask a Question Modal */}
      {isAskQuestionOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            onClick={() => setIsAskQuestionOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl z-10 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-sm font-bold text-[#023F2F] inline-flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#CD9D3B]" />
                  <span>প্রোডাক্ট সম্পর্কে প্রশ্ন করুন</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAskQuestionOpen(false)}
                  className="text-gray-400 hover:text-gray-800 cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleQuestionSubmit} className="space-y-3">
                {questionError && (
                  <p className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {questionError}
                  </p>
                )}
                <textarea
                  rows={3}
                  required
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder={`"${product.name}" সম্পর্কে আপনার প্রশ্ন লিখুন...`}
                  className="w-full p-3 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                />
                <button
                  type="submit"
                  disabled={isSubmittingQuestion || !questionText.trim()}
                  className="w-full h-10 bg-[#023F2F] hover:bg-[#01291e] disabled:opacity-60 text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  {isSubmittingQuestion && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>প্রশ্ন পাঠান</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
      <TrustFeaturesBar />
      <FloatingContact />
      <Footer />
    </div>
  );
}
