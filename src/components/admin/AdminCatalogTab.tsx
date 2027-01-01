"use client";

import React, { useState } from "react";
import {
  FolderTree,
  Package,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Search,
  Loader2,
  X,
  Star,
  MessageSquarePlus,
  CheckCircle2,
  ImagePlus,
  ChevronLeft,
  ChevronRight,
  Tags,
  Layers,
  ListChecks,
  Link2,
  Copy,
  Clock,
  Share2,
  Ruler,
} from "lucide-react";
import {
  CategoryItem,
  Product,
  ProductColor,
  ProductPackageOption,
  ProductSizeChart,
} from "@/types/ecommerce";
import {
  AdminReviewInviteRecord,
  AdminReviewRecord,
  uploadAdminImageBatch,
  uploadAdminImageFile,
} from "./adminTypes";

interface AdminCatalogTabProps {
  categories: CategoryItem[];
  products: Product[];
  reviews: AdminReviewRecord[];
  reviewInvites?: AdminReviewInviteRecord[];
  onAction: (
    method: "post" | "patch" | "delete",
    url: string,
    body?: Record<string, unknown>,
    successMsg?: string,
  ) => Promise<boolean>;
}

export function AdminCatalogTab({
  categories,
  products,
  reviews,
  reviewInvites = [],
  onAction,
}: AdminCatalogTabProps) {
  const [busy, setBusy] = useState(false);

  // Admin Review Invite Generator state
  const [inviteProductId, setInviteProductId] = useState<string>(
    products[0]?.id || "",
  );
  const [inviteCustomerName, setInviteCustomerName] = useState("");
  const [inviteCustomerPhone, setInviteCustomerPhone] = useState("");
  const [inviteNote, setInviteNote] = useState("");
  const [inviteExpiryHours, setInviteExpiryHours] = useState<number>(24);
  const [inviteMaxUses, setInviteMaxUses] = useState<number>(1);
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Admin Review Manager state
  const [reviewProductId, setReviewProductId] = useState<string>(
    products[0]?.id || "",
  );
  const [reviewUserName, setReviewUserName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewVerified, setReviewVerified] = useState(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Category form state (supports Add & Edit + live auto-slug preview)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catSlugTouched, setCatSlugTouched] = useState(false);
  const [catImage, setCatImage] = useState(
    "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=700&auto=format&fit=crop&q=85",
  );
  const [catOrder, setCatOrder] = useState(10);

  const toCleanSlug = (input: string) =>
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName("");
    setCatSlug("");
    setCatSlugTouched(false);
    setCatImage(
      "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=700&auto=format&fit=crop&q=85",
    );
    setCatOrder(10);
  };

  const openEditCategory = (cat: CategoryItem) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name || "");
    setCatSlug(cat.slug || "");
    setCatSlugTouched(true);
    setCatImage(cat.image || "");
    setCatOrder(cat.sortOrder ?? 0);
  };

  // Product modal / full form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingCatImg, setUploadingCatImg] = useState(false);
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [pName, setPName] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pSku, setPSku] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pSubcategory, setPSubcategory] = useState("");
  const [pPrice, setPPrice] = useState(1050);
  const [pOrigPrice, setPOrigPrice] = useState<string>("1450");
  const [pPriceMax, setPPriceMax] = useState<string>("");
  const [pDiscountPct, setPDiscountPct] = useState<string>("");
  const [pStock, setPStock] = useState(25);
  const [pInStock, setPInStock] = useState(true);
  const [pIsActive, setPIsActive] = useState(true);
  const [pViewerCount, setPViewerCount] = useState(36);
  const [pFabric, setPFabric] = useState("Original Dubai Cherry");

  // Multi-image gallery (index 0 is primary cover image)
  const [pGallery, setPGallery] = useState<string[]>([]);
  const [pImageUrlInput, setPImageUrlInput] = useState("");

  // Sizes, package options & colors
  const [pSizeLabel, setPSizeLabel] = useState("লং সাইজ");
  const [pSizes, setPSizes] = useState("৫০, ৫২, ৫৪, ৫৬");
  const [pSizeChartTitle, setPSizeChartTitle] = useState(
    "বোরকা সাইজ গাইড (Size Chart)",
  );
  const [pSizeChartHeaders, setPSizeChartHeaders] = useState<string[]>([
    "লং সাইজ",
    "উচ্চতা",
    "বডি",
  ]);
  const [pSizeChartRows, setPSizeChartRows] = useState<string[][]>([
    ["৫০ ইঞ্চি", "4'10\" - 5'0\"", "ফ্রি সাইজ (৪৪\" পর্যন্ত)"],
    ["৫২ ইঞ্চি", "5'1\" - 5'3\"", "ফ্রি সাইজ (৪৬\" পর্যন্ত)"],
    ["৫৪ ইঞ্চি", "5'3\" - 5'5\"", "ফ্রি সাইজ (৪৮\" পর্যন্ত)"],
    ["৫৬ ইঞ্চি", "5'5\" - 5'8\"", "ফ্রি সাইজ (৫০\" পর্যন্ত)"],
  ]);
  const [pSizeChartNote, setPSizeChartNote] = useState("");
  const [pPackageOptions, setPPackageOptions] = useState<ProductPackageOption[]>([
    { label: "শুধু বোরকা", price: 1050 },
    { label: "হিজাব সহ", price: 1250 },
  ]);
  const [pColors, setPColors] = useState<ProductColor[]>([]);

  // Rich editorial & specifications
  const [pShortHeadline, setPShortHeadline] = useState("");
  const [pHighlightsText, setPHighlightsText] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pTagsText, setPTagsText] = useState("New Arrival 2026, SMRI Collection");
  const [pSpecs, setPSpecs] = useState<Array<{ key: string; value: string }>>([
    { key: "Fabric", value: "Original Dubai Cherry" },
    { key: "Work", value: "Premium Embroidery & Stone" },
    { key: "Lengths Available", value: "50, 52, 54, 56" },
  ]);

  const [pIsNew, setPIsNew] = useState(true);
  const [pIsTopSelling, setPIsTopSelling] = useState(false);
  const [pIsFeatured, setPIsFeatured] = useState(false);

  const openNewProductForm = () => {
    setEditingProductId(null);
    setUploadErrorMsg(null);
    setPName("");
    setPSlug("");
    setPSku("");
    setPCategoryId(categories[0]?.id || "");
    setPSubcategory("");
    setPPrice(1050);
    setPOrigPrice("1450");
    setPPriceMax("");
    setPDiscountPct("");
    setPStock(25);
    setPInStock(true);
    setPIsActive(true);
    setPViewerCount(36);
    setPFabric("Original Dubai Cherry");
    setPGallery([]);
    setPImageUrlInput("");
    setPSizeLabel("লং সাইজ");
    setPSizes("৫০, ৫২, ৫৪, ৫৬");
    setPSizeChartTitle("বোরকা সাইজ গাইড (Size Chart)");
    setPSizeChartHeaders(["লং সাইজ", "উচ্চতা", "বডি"]);
    setPSizeChartRows([
      ["৫০ ইঞ্চি", "4'10\" - 5'0\"", "ফ্রি সাইজ (৪৪\" পর্যন্ত)"],
      ["৫২ ইঞ্চি", "5'1\" - 5'3\"", "ফ্রি সাইজ (৪৬\" পর্যন্ত)"],
      ["৫৪ ইঞ্চি", "5'3\" - 5'5\"", "ফ্রি সাইজ (৪৮\" পর্যন্ত)"],
      ["৫৬ ইঞ্চি", "5'5\" - 5'8\"", "ফ্রি সাইজ (৫০\" পর্যন্ত)"],
    ]);
    setPSizeChartNote("");
    setPPackageOptions([
      { label: "শুধু বোরকা", price: 1050 },
      { label: "হিজাব সহ", price: 1250 },
    ]);
    setPColors([]);
    setPShortHeadline("");
    setPHighlightsText(
      "অরিজিনাল দুবাই চেরি ফেব্রিক\nনিখুঁত এমব্রয়ডারি ও স্টোন ওয়ার্ক\n৫০ / ৬০ ইঞ্চি ফ্লোয়িং ঘেরের ডিজাইন",
    );
    setPDesc("");
    setPTagsText("New Arrival 2026, SMRI Collection");
    setPSpecs([
      { key: "Fabric", value: "Original Dubai Cherry" },
      { key: "Work", value: "Premium Embroidery & Stone" },
      { key: "Lengths Available", value: "50, 52, 54, 56" },
      { key: "Origin", value: "Imported Dubai Material" },
    ]);
    setPIsNew(true);
    setPIsTopSelling(false);
    setPIsFeatured(false);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProductId(p.id);
    setUploadErrorMsg(null);
    setPName(p.name);
    setPSlug(p.slug || "");
    setPSku(p.sku || "");
    setPCategoryId(p.categoryId || categories[0]?.id || "");
    setPSubcategory(p.subcategory || "");
    setPPrice(p.price);
    setPOrigPrice(p.originalPrice ? String(p.originalPrice) : "");
    setPPriceMax(p.priceMax ? String(p.priceMax) : "");
    setPDiscountPct(
      typeof p.discountPercentage === "number"
        ? String(p.discountPercentage)
        : "",
    );
    setPStock(p.stockCount ?? 25);
    setPInStock(p.inStock !== false);
    setPIsActive(p.isActive !== false);
    setPViewerCount(p.viewerCount ?? 36);
    setPFabric(p.fabric || "");

    const combined = Array.from(
      new Set([p.image, ...(p.images || [])].map((x) => (x || "").trim()).filter(Boolean)),
    );
    setPGallery(combined);
    setPImageUrlInput("");

    setPSizeLabel(p.sizeLabel || "লং সাইজ");
    setPSizes((p.sizes || ["৫০", "৫২", "৫৪", "৫৬"]).join(", "));
    const sc: ProductSizeChart | null | undefined = p.sizeChart;
    if (sc && Array.isArray(sc.headers) && Array.isArray(sc.rows)) {
      setPSizeChartTitle(sc.title || "");
      setPSizeChartHeaders(sc.headers.map((h) => String(h || "")));
      setPSizeChartRows(
        sc.rows.map((r) => (Array.isArray(r) ? r.map((c) => String(c || "")) : [])),
      );
      setPSizeChartNote(sc.note || "");
    } else {
      const isBag = (p.category || "").toLowerCase().includes("bag");
      setPSizeChartTitle(isBag ? "" : "বোরকা সাইজ গাইড (Size Chart)");
      setPSizeChartHeaders(isBag ? [] : ["লং সাইজ", "উচ্চতা", "বডি"]);
      setPSizeChartRows(
        isBag
          ? []
          : [
              ["৫০ ইঞ্চি", "4'10\" - 5'0\"", "ফ্রি সাইজ (৪৪\" পর্যন্ত)"],
              ["৫২ ইঞ্চি", "5'1\" - 5'3\"", "ফ্রি সাইজ (৪৬\" পর্যন্ত)"],
              ["৫৪ ইঞ্চি", "5'3\" - 5'5\"", "ফ্রি সাইজ (৪৮\" পর্যন্ত)"],
              ["৫৬ ইঞ্চি", "5'5\" - 5'8\"", "ফ্রি সাইজ (৫০\" পর্যন্ত)"],
            ],
      );
      setPSizeChartNote("");
    }
    setPPackageOptions(
      Array.isArray(p.packageOptions) && p.packageOptions.length > 0
        ? p.packageOptions.map((o) => ({
            label: String(o.label || ""),
            price: Number(o.price) || p.price,
          }))
        : [],
    );
    setPColors(
      Array.isArray(p.colors)
        ? p.colors.map((c) => ({
            name: String(c.name || ""),
            hex: String(c.hex || "#023F2F"),
            inStock: c.inStock !== false,
          }))
        : [],
    );
    setPShortHeadline(p.shortHeadline || "");
    setPHighlightsText((p.bengaliHighlights || []).join("\n"));
    setPDesc(p.description || "");
    setPTagsText((p.tags || []).join(", "));

    const specPairs = p.specifications
      ? Object.entries(p.specifications).map(([key, value]) => ({
          key,
          value: String(value ?? ""),
        }))
      : [];
    setPSpecs(specPairs);

    setPIsNew(Boolean(p.isNew));
    setPIsTopSelling(Boolean(p.isTopSelling));
    setPIsFeatured(Boolean(p.isFeatured));
    setShowProductForm(true);
  };

  const handleGalleryFiles = async (files: File[]) => {
    if (!files.length) return;
    setUploadErrorMsg(null);
    setUploadingImages(true);
    try {
      const urls = await uploadAdminImageBatch(files.slice(0, 10), {
        maxWidth: 960,
        quality: 0.84,
      });
      setPGallery((prev) => Array.from(new Set([...prev, ...urls])));
    } catch (err) {
      setUploadErrorMsg(
        err instanceof Error ? err.message : "ইমেজ আপলোড ব্যর্থ হয়েছে",
      );
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddGalleryUrl = () => {
    const clean = pImageUrlInput.trim();
    if (!clean) return;
    setPGallery((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setPImageUrlInput("");
    setUploadErrorMsg(null);
  };

  const moveGalleryImage = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    setPGallery((prev) => {
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const setAsCoverImage = (idx: number) => {
    setPGallery((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      return [picked, ...next];
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !catImage.trim()) return;
    setBusy(true);
    try {
      const payload = {
        name: catName.trim(),
        slug: catSlug.trim() || toCleanSlug(catName) || undefined,
        image: catImage.trim(),
        sortOrder: Number(catOrder) || 0,
      };
      const ok = editingCategoryId
        ? await onAction(
            "patch",
            `/admin/v1/categories/${editingCategoryId}`,
            payload,
            "ক্যাটাগরি ও হোমপেজ সেকশন আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/categories",
            {
              ...payload,
              isActive: true,
              showInStrip: true,
            },
            "নতুন ক্যাটাগরি ও হোমপেজ সেকশন তৈরি হয়েছে!",
          );
      if (ok) {
        resetCategoryForm();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingUrl = pImageUrlInput.trim();
    const finalGallery =
      pendingUrl && !pGallery.includes(pendingUrl)
        ? [...pGallery, pendingUrl]
        : pGallery;

    if (!pName.trim() || !pCategoryId) return;
    if (finalGallery.length === 0) {
      setUploadErrorMsg("কমপক্ষে ১টি প্রোডাক্ট ইমেজ আপলোড করুন বা URL দিন");
      return;
    }

    setBusy(true);
    try {
      const numericPrice = Math.max(1, Number(pPrice) || 100);
      const numericOrig = pOrigPrice.trim() ? Number(pOrigPrice) : null;
      const numericMax = pPriceMax.trim() ? Number(pPriceMax) : null;
      const explicitDisc = pDiscountPct.trim()
        ? Math.min(99, Math.max(0, Number(pDiscountPct)))
        : numericOrig && numericOrig > numericPrice
          ? Math.round(((numericOrig - numericPrice) / numericOrig) * 100)
          : null;

      const sizeArray = pSizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const highlightsArray = pHighlightsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const tagsArray = pTagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const cleanPackages = pPackageOptions
        .filter((o) => o.label.trim() && Number(o.price) > 0)
        .map((o) => ({
          label: o.label.trim(),
          price: Math.round(Number(o.price)),
        }));

      const cleanColors = pColors
        .filter((c) => c.name.trim())
        .map((c) => ({
          name: c.name.trim(),
          hex: c.hex.trim() || "#023F2F",
          inStock: c.inStock !== false,
        }));

      const specsRecord: Record<string, string> = {};
      for (const row of pSpecs) {
        const k = row.key.trim();
        const v = row.value.trim();
        if (k && v) {
          specsRecord[k] = v;
        }
      }

      const cleanHeaders = pSizeChartHeaders.map((h) => h.trim());
      const hasValidSizeChart =
        cleanHeaders.some(Boolean) &&
        pSizeChartRows.some((r) => r.some((cell) => cell.trim().length > 0));
      const cleanSizeChart: ProductSizeChart = hasValidSizeChart
        ? {
            title: pSizeChartTitle.trim() || "সাইজ গাইড (Size Chart)",
            headers: cleanHeaders.map((h, i) => h || `Column ${i + 1}`),
            rows: pSizeChartRows
              .filter((r) => r.some((c) => c.trim().length > 0))
              .map((r) =>
                cleanHeaders.map((_, colIdx) => (r[colIdx] || "").trim()),
              ),
            note: pSizeChartNote.trim(),
          }
        : { title: "", headers: [], rows: [], note: "" };

      const payload: Record<string, unknown> = {
        name: pName.trim(),
        ...(pSlug.trim() ? { slug: pSlug.trim() } : {}),
        categoryId: pCategoryId,
        subcategory: pSubcategory.trim() || null,
        sku: pSku.trim() || null,
        price: numericPrice,
        priceMax: numericMax && numericMax > numericPrice ? numericMax : null,
        originalPrice:
          numericOrig && numericOrig > numericPrice ? numericOrig : null,
        discountPercentage: explicitDisc,
        image: finalGallery[0],
        images: finalGallery,
        stockCount: Math.max(0, Number(pStock) || 0),
        inStock: pInStock && (Number(pStock) || 0) > 0,
        isActive: pIsActive,
        viewerCount: Math.max(0, Number(pViewerCount) || 0),
        fabric: pFabric.trim() || null,
        sizeLabel: pSizeLabel.trim() || "লং সাইজ",
        sizes: sizeArray.length > 0 ? sizeArray : ["Free Size"],
        sizeChart: cleanSizeChart,
        packageOptions: cleanPackages.length > 0 ? cleanPackages : null,
        colors: cleanColors.length > 0 ? cleanColors : null,
        shortHeadline: pShortHeadline.trim() || null,
        bengaliHighlights: highlightsArray,
        description: pDesc.trim() || null,
        tags: tagsArray,
        specifications:
          Object.keys(specsRecord).length > 0 ? specsRecord : null,
        isNew: pIsNew,
        isTopSelling: pIsTopSelling,
        isFeatured: pIsFeatured,
      };

      const ok = editingProductId
        ? await onAction(
            "patch",
            `/admin/v1/products/${editingProductId}`,
            payload,
            "প্রোডাক্ট আপডেট হয়েছে",
          )
        : await onAction(
            "post",
            "/admin/v1/products",
            payload,
            "নতুন প্রোডাক্ট যোগ করা হয়েছে",
          );
      if (ok) {
        setShowProductForm(false);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdminReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPid = reviewProductId || products[0]?.id;
    if (!targetPid || !reviewUserName.trim() || !reviewComment.trim()) return;
    setIsSubmittingReview(true);
    try {
      const ok = await onAction(
        "post",
        `/admin/v1/products/${targetPid}/reviews`,
        {
          userName: reviewUserName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim(),
          verified: reviewVerified,
        },
        "প্রোডাক্টের নতুন রিভিউ সফলভাবে যুক্ত হয়েছে!",
      );
      if (ok) {
        setReviewUserName("");
        setReviewRating(5);
        setReviewComment("");
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPid = inviteProductId || products[0]?.id;
    if (!targetPid) return;
    setIsGeneratingInvite(true);
    try {
      const ok = await onAction(
        "post",
        "/admin/v1/review-invites",
        {
          productId: targetPid,
          customerName: inviteCustomerName.trim() || null,
          customerPhone: inviteCustomerPhone.trim() || null,
          note: inviteNote.trim() || null,
          expiresInHours: Number(inviteExpiryHours) || 24,
          maxUses: Number(inviteMaxUses) || 1,
        },
        "কাস্টমারের জন্য এক্সপায়ারিং রিভিউ লিংক তৈরি হয়েছে!",
      );
      if (ok) {
        setInviteCustomerName("");
        setInviteCustomerPhone("");
        setInviteNote("");
      }
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  const getInviteFullUrl = (token: string) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/review/${token}`;
    }
    return `/review/${token}`;
  };

  const copyInviteLink = async (token: string) => {
    const url = getInviteFullUrl(token);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken((prev) => (prev === token ? null : prev)), 2500);
    } catch {
      window.prompt("কপি করতে Ctrl+C চাপুন:", url);
    }
  };

  const getCategoryLabel = (cat: unknown): string => {
    if (typeof cat === "string") return cat;
    if (cat && typeof cat === "object" && "name" in cat) {
      return String((cat as { name?: unknown }).name || "");
    }
    return "";
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      getCategoryLabel(p.category).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* 1. CATEGORIES MANAGEMENT */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <FolderTree className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Categories Management ({categories.length})
            </h3>
            <p className="text-xs text-gray-500">
              নতুন ক্যাটাগরি যোগ করলে হোমপেজে ওই স্লাগের প্রোডাক্ট সেকশন এবং নেভবার/সার্চ সাজেশন স্বয়ংক্রিয়ভাবে তৈরি হবে
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSaveCategory}
          className="p-4 rounded-xl bg-[#f9fbfa] border-2 border-[#023F2F]/15 space-y-3 text-xs"
        >
          {editingCategoryId && (
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
              <span className="font-bold text-[#023F2F]">
                Editing Category: {catName}
              </span>
              <button
                type="button"
                onClick={resetCategoryForm}
                className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Edit</span>
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => {
                const nextName = e.target.value;
                setCatName(nextName);
                if (!catSlugTouched) {
                  setCatSlug(toCleanSlug(nextName));
                }
              }}
              placeholder="e.g. Hijab & Niqab"
              className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Section &amp; URL Slug
            </label>
            <input
              type="text"
              value={catSlug}
              onChange={(e) => {
                setCatSlugTouched(true);
                setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
              }}
              placeholder="hijab-niqab"
              className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-mono text-[11px]"
            />
          </div>
          <div className="lg:col-span-2 flex gap-1.5 items-end">
            <div className="flex-1">
              <label className="block font-bold text-gray-700 mb-1">
                Category Image URL *
              </label>
              <input
                type="text"
                required
                value={catImage}
                onChange={(e) => setCatImage(e.target.value)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>
            <label className="h-9 px-2.5 bg-white border border-gray-300 hover:border-[#023F2F] rounded-lg flex items-center gap-1 cursor-pointer">
              {uploadingCatImg ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#023F2F]" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
              )}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingCatImg}
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setUploadingCatImg(true);
                    try {
                      setCatImage(
                        await uploadAdminImageFile(f, {
                          maxWidth: 600,
                          quality: 0.84,
                        }),
                      );
                    } catch (err) {
                      alert(err instanceof Error ? err.message : "Upload failed");
                    } finally {
                      setUploadingCatImg(false);
                      e.target.value = "";
                    }
                  }
                }}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={catOrder}
              onChange={(e) => setCatOrder(Number(e.target.value) || 0)}
              className="w-16 h-9 px-2 bg-white border border-gray-300 rounded-lg"
              title="Order"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex-1 h-9 px-3 bg-[#023F2F] text-white font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
            >
              {!editingCategoryId && <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />}
              <span>{editingCategoryId ? "Update" : "Add"}</span>
            </button>
          </div>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${
                editingCategoryId === cat.id
                  ? "border-[#023F2F] bg-[#f9fbfa]"
                  : "border-gray-200"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name}
                className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">{cat.name}</p>
                <p className="text-[11px] text-gray-500">
                  {cat.slug} • {cat._count?.products ?? 0} products
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditCategory(cat)}
                  className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer inline-flex items-center gap-1"
                  aria-label="Edit category"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction("patch", `/admin/v1/categories/${cat.id}`, {
                      isActive: !cat.isActive,
                    })
                  }
                  className={`px-2 py-1 rounded font-bold cursor-pointer ${
                    cat.isActive !== false
                      ? "bg-[#eff6f3] text-[#023F2F]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {cat.isActive !== false ? "Active" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "delete",
                      `/admin/v1/categories/${cat.id}`,
                      undefined,
                      "ক্যাটাগরি মুছে ফেলা হয়েছে",
                    )
                  }
                  className="text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PRODUCTS MANAGEMENT */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Products Catalog ({products.length})
              </h3>
              <p className="text-xs text-gray-500">
                নতুন প্রোডাক্ট যোগ, মূল্য/স্টক এডিট অথবা ডিলিট করুন
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products..."
                className="h-9 pl-8 pr-3 text-xs border border-gray-300 rounded-lg"
              />
            </div>
            <button
              type="button"
              onClick={openNewProductForm}
              className="h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {showProductForm && (
          <form
            onSubmit={handleSaveProduct}
            className="p-4 sm:p-5 rounded-2xl bg-[#f9fbfa] border-2 border-[#023F2F]/20 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-[#023F2F]">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h4>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="p-1 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* A. Core Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="যেমন: Humayra Pearl Sleeve Borka"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Category *</label>
                <select
                  required
                  value={pCategoryId}
                  onChange={(e) => setPCategoryId(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">
                  Subcategory (Optional)
                </label>
                <input
                  type="text"
                  value={pSubcategory}
                  onChange={(e) => setPSubcategory(e.target.value)}
                  placeholder="যেমন: Dubai Cherry Abaya"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Fabric / Material</label>
                <input
                  type="text"
                  value={pFabric}
                  onChange={(e) => setPFabric(e.target.value)}
                  placeholder="Original Dubai Cherry"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">SKU / Product Code</label>
                <input
                  type="text"
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  placeholder="SMRI-ABY-01"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  URL Slug (Optional)
                </label>
                <input
                  type="text"
                  value={pSlug}
                  onChange={(e) => setPSlug(e.target.value)}
                  placeholder="auto-generated-from-name"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-mono"
                />
              </div>
            </div>

            {/* B. Pricing, Stock & Viewers */}
            <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
              <p className="font-bold text-[#023F2F] flex items-center gap-1.5">
                <Tags className="w-3.5 h-3.5 text-[#CD9D3B]" />
                <span>Pricing, Stock &amp; Social Proof</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block font-bold mb-1">Sale Price (Tk) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(Number(e.target.value) || 0)}
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Original Price (Tk)</label>
                  <input
                    type="number"
                    min={0}
                    value={pOrigPrice}
                    onChange={(e) => setPOrigPrice(e.target.value)}
                    placeholder="1550"
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Max Range (Tk)</label>
                  <input
                    type="number"
                    min={0}
                    value={pPriceMax}
                    onChange={(e) => setPPriceMax(e.target.value)}
                    placeholder="Optional range"
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Discount %</label>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={pDiscountPct}
                    onChange={(e) => setPDiscountPct(e.target.value)}
                    placeholder="Auto"
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Stock Count</label>
                  <input
                    type="number"
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(Number(e.target.value) || 0)}
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Live Viewers</label>
                  <input
                    type="number"
                    min={0}
                    value={pViewerCount}
                    onChange={(e) => setPViewerCount(Number(e.target.value) || 0)}
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* C. Professional Gallery Uploader */}
            <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#023F2F] flex items-center gap-1.5">
                    <ImagePlus className="w-4 h-4 text-[#CD9D3B]" />
                    <span>
                      Product Images &amp; Gallery ({pGallery.length}টি ইমেজ) *
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-500">
                    ১ম ছবিটি কভার হিসেবে দেখানো হবে। একসাথে একাধিক ছবি আপলোড (Auto-WebP অপ্টিমাইজড) অথবা URL যোগ করুন।
                  </p>
                </div>

                <label className="h-9 px-3.5 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                  {uploadingImages ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  )}
                  <span>
                    {uploadingImages ? "Uploading..." : "Upload Photos"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingImages}
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      void handleGalleryFiles(files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {/* Dropzone & URL Add Bar */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  const dropped = Array.from(e.dataTransfer.files || []);
                  void handleGalleryFiles(dropped);
                }}
                className={`p-3 rounded-xl border-2 border-dashed transition-colors ${
                  isDragOver
                    ? "border-[#023F2F] bg-[#eff6f3]"
                    : "border-gray-300 bg-[#f9fbfa]"
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={pImageUrlInput}
                    onChange={(e) => setPImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="ছবির URL পেস্ট করুন অথবা এই বক্সে ছবি ড্র্যাগ অ্যান্ড ড্রপ করুন..."
                    className="flex-1 h-9 px-3 bg-white border border-gray-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="h-9 px-4 bg-white border border-[#023F2F] text-[#023F2F] hover:bg-[#023F2F] hover:text-white font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    + Add URL
                  </button>
                </div>
                {uploadErrorMsg && (
                  <p className="text-[11px] text-red-600 font-semibold mt-2">
                    {uploadErrorMsg}
                  </p>
                )}
              </div>

              {pGallery.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-1">
                  {pGallery.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl.slice(0, 32)}-${idx}`}
                      className={`group relative rounded-xl overflow-hidden border-2 bg-gray-50 ${
                        idx === 0
                          ? "border-[#023F2F] ring-1 ring-[#023F2F]/25"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="aspect-[3/3.6] relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-full object-cover object-top"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-[#023F2F] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setPGallery((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label="Remove image"
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/95 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-1 bg-white border-t border-gray-100 flex items-center justify-between gap-1">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveGalleryImage(idx, -1)}
                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                            title="Move left"
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pGallery.length - 1}
                            onClick={() => moveGalleryImage(idx, 1)}
                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                            title="Move right"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setAsCoverImage(idx)}
                            className="text-[10px] font-bold text-[#023F2F] hover:underline px-1 cursor-pointer"
                          >
                            Set Cover
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* D. Sizes, Set Options & Colors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Sizes + Package/Set Options */}
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
                <p className="font-bold text-[#023F2F] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  <span>Sizes &amp; Set / Package Options</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold mb-1">Size Label</label>
                    <input
                      type="text"
                      value={pSizeLabel}
                      onChange={(e) => setPSizeLabel(e.target.value)}
                      placeholder="লং সাইজ"
                      className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold mb-1">
                      Sizes (comma separated)
                    </label>
                    <input
                      type="text"
                      value={pSizes}
                      onChange={(e) => setPSizes(e.target.value)}
                      placeholder="৫০, ৫২, ৫৪, ৫৬"
                      className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-gray-800">
                      Set Options (e.g. শুধু বোরকা / হিজাব সহ)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setPPackageOptions((prev) => [
                          ...prev,
                          { label: "", price: Number(pPrice) || 1050 },
                        ])
                      }
                      className="text-[11px] font-bold text-[#023F2F] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Option</span>
                    </button>
                  </div>
                  {pPackageOptions.length === 0 ? (
                    <p className="text-[11px] text-gray-400">
                      কোনো আলাদা সেট অপশন যোগ করা হয়নি (ডিফল্ট সেট ব্যবহৃত হবে)।
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {pPackageOptions.map((opt, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) =>
                              setPPackageOptions((prev) =>
                                prev.map((row, idx) =>
                                  idx === i
                                    ? { ...row, label: e.target.value }
                                    : row,
                                ),
                              )
                            }
                            placeholder="অপশন নাম (যেমন: হিজাব সহ)"
                            className="flex-1 h-8 px-2.5 bg-white border border-gray-300 rounded-lg"
                          />
                          <input
                            type="number"
                            min={1}
                            value={opt.price}
                            onChange={(e) =>
                              setPPackageOptions((prev) =>
                                prev.map((row, idx) =>
                                  idx === i
                                    ? {
                                        ...row,
                                        price: Number(e.target.value) || 0,
                                      }
                                    : row,
                                ),
                              )
                            }
                            placeholder="Price"
                            className="w-24 h-8 px-2 bg-white border border-gray-300 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPPackageOptions((prev) =>
                                prev.filter((_, idx) => idx !== i),
                              )
                            }
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                            aria-label="Remove set option"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Product Color Swatches + Tags */}
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#023F2F]">
                    Color Variants (Optional)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setPColors((prev) => [
                        ...prev,
                        { name: "", hex: "#023F2F", inStock: true },
                      ])
                    }
                    className="text-[11px] font-bold text-[#023F2F] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Color</span>
                  </button>
                </div>

                {pColors.length === 0 ? (
                  <p className="text-[11px] text-gray-400">
                    কোনো কালার ভ্যারিয়েন্ট যোগ করা হয়নি। প্রোডাক্ট ডিটেইলসে কালার চিপ দেখাতে + Add Color চাপুন।
                  </p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {pColors.map((col, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="color"
                          value={col.hex}
                          onChange={(e) =>
                            setPColors((prev) =>
                              prev.map((row, idx) =>
                                idx === i
                                  ? { ...row, hex: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          className="w-8 h-8 rounded border border-gray-300 cursor-pointer shrink-0 p-0.5"
                        />
                        <input
                          type="text"
                          value={col.name}
                          onChange={(e) =>
                            setPColors((prev) =>
                              prev.map((row, idx) =>
                                idx === i
                                  ? { ...row, name: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          placeholder="Color name (e.g. Coffee)"
                          className="flex-1 h-8 px-2.5 bg-white border border-gray-300 rounded-lg"
                        />
                        <label className="flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={col.inStock !== false}
                            onChange={(e) =>
                              setPColors((prev) =>
                                prev.map((row, idx) =>
                                  idx === i
                                    ? { ...row, inStock: e.target.checked }
                                    : row,
                                ),
                              )
                            }
                            className="accent-[#023F2F]"
                          />
                          <span>Stock</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setPColors((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                          aria-label="Remove color"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <label className="block font-bold mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={pTagsText}
                    onChange={(e) => setPTagsText(e.target.value)}
                    placeholder="New Arrival 2026, SMRI Collection, Eid Special"
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Product Size Chart Builder */}
            <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#023F2F] flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#CD9D3B]" />
                    <span>Product Size Chart / Guide</span>
                  </p>
                  <p className="text-[11px] text-gray-500">
                    প্রোডাক্ট ডিটেইলস পেজের Size Chart মডালে ক্রেতারা এই টেবিলটি দেখতে পাবেন
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setPSizeChartTitle("বোরকা সাইজ গাইড (Size Chart)");
                      setPSizeChartHeaders(["লং সাইজ", "উচ্চতা", "বডি"]);
                      setPSizeChartRows([
                        ["৫০ ইঞ্চি", "4'10\" - 5'0\"", "ফ্রি সাইজ (৪৪\" পর্যন্ত)"],
                        ["৫২ ইঞ্চি", "5'1\" - 5'3\"", "ফ্রি সাইজ (৪৬\" পর্যন্ত)"],
                        ["৫৪ ইঞ্চি", "5'3\" - 5'5\"", "ফ্রি সাইজ (৪৮\" পর্যন্ত)"],
                        ["৫৬ ইঞ্চি", "5'5\" - 5'8\"", "ফ্রি সাইজ (৫০\" পর্যন্ত)"],
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-bold hover:bg-[#e1eee8] cursor-pointer"
                  >
                    Borka Template
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPSizeChartTitle("ব্যাগ ডাইমেনশন গাইড (Dimensions)");
                      setPSizeChartHeaders(["সাইজ", "উচ্চতা", "প্রস্থ", "গভীরতা"]);
                      setPSizeChartRows([
                        ["Medium", "১০ ইঞ্চি", "১২ ইঞ্চি", "৪.৫ ইঞ্চি"],
                        ["Large", "১২ ইঞ্চি", "১৪ ইঞ্চি", "৫ ইঞ্চি"],
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#fbf6ea] text-[#8a6318] font-bold hover:bg-[#f5ebd2] cursor-pointer"
                  >
                    Bag Template
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPSizeChartTitle("");
                      setPSizeChartHeaders([]);
                      setPSizeChartRows([]);
                      setPSizeChartNote("");
                    }}
                    className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 font-bold hover:bg-red-50 cursor-pointer"
                  >
                    Hide / Clear
                  </button>
                </div>
              </div>

              {pSizeChartHeaders.length === 0 ? (
                <p className="text-[11px] text-gray-400">
                  এই প্রোডাক্টের জন্য কোনো Size Chart চালু নেই। যোগ করতে &ldquo;Borka Template&rdquo;, &ldquo;Bag Template&rdquo; অথবা নিচের &ldquo;+ Column&rdquo; বাটনে ক্লিক করুন।
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold mb-1">
                        Modal Heading (Title)
                      </label>
                      <input
                        type="text"
                        value={pSizeChartTitle}
                        onChange={(e) => setPSizeChartTitle(e.target.value)}
                        placeholder="যেমন: বোরকা সাইজ গাইড (Size Chart)"
                        className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">
                        Extra Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={pSizeChartNote}
                        onChange={(e) => setPSizeChartNote(e.target.value)}
                        placeholder="যেমন: ১-২ ইঞ্চি কম-বেশি হতে পারে"
                        className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="w-full text-xs">
                      <thead className="bg-[#eff6f3]">
                        <tr>
                          {pSizeChartHeaders.map((header, colIdx) => (
                            <th key={colIdx} className="p-2 border-b border-gray-200">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={header}
                                  onChange={(e) =>
                                    setPSizeChartHeaders((prev) =>
                                      prev.map((h, i) =>
                                        i === colIdx ? e.target.value : h,
                                      ),
                                    )
                                  }
                                  placeholder={`Column ${colIdx + 1}`}
                                  className="w-full min-w-[90px] h-7 px-2 bg-white border border-gray-300 rounded font-bold text-[#023F2F]"
                                />
                                {pSizeChartHeaders.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPSizeChartHeaders((prev) =>
                                        prev.filter((_, i) => i !== colIdx),
                                      );
                                      setPSizeChartRows((prev) =>
                                        prev.map((r) =>
                                          r.filter((_, i) => i !== colIdx),
                                        ),
                                      );
                                    }}
                                    className="text-red-500 p-1 hover:bg-red-50 rounded cursor-pointer"
                                    aria-label="Remove column"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </th>
                          ))}
                          <th className="p-2 border-b border-gray-200 w-10" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {pSizeChartRows.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            {pSizeChartHeaders.map((_, colIdx) => (
                              <td key={colIdx} className="p-1.5">
                                <input
                                  type="text"
                                  value={row[colIdx] ?? ""}
                                  onChange={(e) =>
                                    setPSizeChartRows((prev) =>
                                      prev.map((r, rI) => {
                                        if (rI !== rowIdx) return r;
                                        const nextRow = pSizeChartHeaders.map(
                                          (__, cI) => r[cI] ?? "",
                                        );
                                        nextRow[colIdx] = e.target.value;
                                        return nextRow;
                                      }),
                                    )
                                  }
                                  placeholder="Value..."
                                  className="w-full min-w-[90px] h-7 px-2 bg-white border border-gray-200 rounded"
                                />
                              </td>
                            ))}
                            <td className="p-1.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setPSizeChartRows((prev) =>
                                    prev.filter((_, rI) => rI !== rowIdx),
                                  )
                                }
                                className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                aria-label="Remove row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    if (pSizeChartHeaders.length >= 8) return;
                    setPSizeChartHeaders((prev) => [
                      ...prev,
                      prev.length === 0 ? "সাইজ" : `Column ${prev.length + 1}`,
                    ]);
                    setPSizeChartRows((prev) =>
                      prev.length === 0
                        ? [[""]]
                        : prev.map((r) => [...r, ""]),
                    );
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#023F2F] hover:underline cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Column</span>
                </button>
                {pSizeChartHeaders.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPSizeChartRows((prev) => [
                        ...prev,
                        pSizeChartHeaders.map(() => ""),
                      ])
                    }
                    className="inline-flex items-center gap-1 font-bold text-[#023F2F] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Size Row</span>
                  </button>
                )}
              </div>
            </div>

            {/* E. Editorial Description, Bengali Highlights & Additional Specifications */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
                <p className="font-bold text-[#023F2F] flex items-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-[#CD9D3B]" />
                  <span>Description &amp; Product Highlights</span>
                </p>
                <div>
                  <label className="block font-bold mb-1">
                    Short Editorial Headline
                  </label>
                  <input
                    type="text"
                    value={pShortHeadline}
                    onChange={(e) => setPShortHeadline(e.target.value)}
                    placeholder="একদম আরামদায়ক ও প্রিমিয়াম কোয়ালিটির অ্যারাবিয়ান বোরকা"
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Bullet Highlights (প্রতি লাইনে ১টি পয়েন্ট)
                  </label>
                  <textarea
                    rows={4}
                    value={pHighlightsText}
                    onChange={(e) => setPHighlightsText(e.target.value)}
                    placeholder={"অরিজিনাল দুবাই চেরি ফেব্রিক\nনিখুঁত এমব্রয়ডারি ও স্টোন ওয়ার্ক"}
                    className="w-full p-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Full Description</label>
                  <textarea
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="বিস্তারিত বিবরণ লিখুন..."
                    className="w-full p-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Additional Information / Specifications Table */}
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#023F2F]">
                    Additional Information Table (Specifications)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setPSpecs((prev) => [...prev, { key: "", value: "" }])
                    }
                    className="text-[11px] font-bold text-[#023F2F] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Row</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {pSpecs.length === 0 ? (
                    <p className="text-[11px] text-gray-400">
                      প্রোডাক্ট পেজের Additional Information টেবিলের জন্য রো যোগ করুন।
                    </p>
                  ) : (
                    pSpecs.map((spec, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={spec.key}
                          onChange={(e) =>
                            setPSpecs((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, key: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          placeholder="Label (e.g. Fabric)"
                          className="w-2/5 h-8 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) =>
                            setPSpecs((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, value: e.target.value }
                                  : row,
                              ),
                            )
                          }
                          placeholder="Value (e.g. Dubai Cherry)"
                          className="flex-1 h-8 px-2.5 bg-white border border-gray-300 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPSpecs((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                          aria-label="Remove specification row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-200">
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pInStock}
                    onChange={(e) => setPInStock(e.target.checked)}
                    className="accent-[#023F2F]"
                  />
                  <span>In Stock</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsActive}
                    onChange={(e) => setPIsActive(e.target.checked)}
                    className="accent-[#023F2F]"
                  />
                  <span>Active (Visible)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsNew}
                    onChange={(e) => setPIsNew(e.target.checked)}
                    className="accent-[#023F2F]"
                  />
                  <span>New Arrival</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsTopSelling}
                    onChange={(e) => setPIsTopSelling(e.target.checked)}
                    className="accent-[#023F2F]"
                  />
                  <span>Top Selling</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsFeatured}
                    onChange={(e) => setPIsFeatured(e.target.checked)}
                    className="accent-[#023F2F]"
                  />
                  <span>Featured</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={busy || uploadingImages}
                className="h-10 px-6 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {editingProductId ? "Update Product" : "Create Product"}
                </span>
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2.5 pr-3">Product</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Price</th>
                <th className="py-2.5 pr-3">Stock</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/70">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-10 h-12 rounded object-cover border border-gray-200 shrink-0"
                      />
                      <span className="font-bold text-gray-900 line-clamp-1 max-w-[200px]">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">
                    {getCategoryLabel(p.category)}
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-[#023F2F]">
                    Tk {p.price.toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-3">{p.stockCount ?? 0}</td>
                  <td className="py-2.5 pr-3">
                    <button
                      type="button"
                      onClick={() =>
                        void onAction("patch", `/admin/v1/products/${p.id}`, {
                          isActive: p.isActive === false,
                        })
                      }
                      className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                        p.isActive !== false
                          ? "bg-[#eff6f3] text-[#023F2F]"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {p.isActive !== false ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditProductForm(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onAction(
                          "delete",
                          `/admin/v1/products/${p.id}`,
                          undefined,
                          "প্রোডাক্ট আপডেট/মুছে ফেলা হয়েছে",
                        )
                      }
                      className="inline-flex items-center p-1.5 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. CUSTOMER REVIEW INVITE LINKS + ADMIN DIRECT REVIEWS CONTROL */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Link2 className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Verified Customer Review Links ({reviewInvites.length}) &amp; Admin Reviews ({reviews.length})
              </h3>
              <p className="text-xs text-gray-500">
                কাস্টমারদের জন্য মেয়াদসহ রিভিউ লিংক জেনারেট করুন (মেয়াদ শেষে অটো-লিংক কাজ করবে না) অথবা নিজে যেকোনো প্রোডাক্টে রিভিউ দিন
              </p>
            </div>
          </div>
        </div>

        {/* 3A. Expiring Customer Review Invite Link Generator */}
        <form
          onSubmit={handleGenerateInvite}
          className="p-4 rounded-xl bg-[#f4f8f6] border border-[#023F2F]/20 space-y-3 text-xs"
        >
          <p className="font-bold text-[#023F2F] flex items-center gap-1.5 text-[13px]">
            <Clock className="w-4 h-4 text-[#CD9D3B]" />
            <span>Generate Expiring Customer Review Link</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Target Product *
              </label>
              <select
                required
                value={inviteProductId || products[0]?.id || ""}
                onChange={(e) => setInviteProductId(e.target.value)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold text-[#023F2F]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — Tk {p.price}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Link Expiry Duration *
              </label>
              <select
                value={inviteExpiryHours}
                onChange={(e) => setInviteExpiryHours(Number(e.target.value))}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold"
              >
                <option value={1}>1 Hour (১ ঘণ্টা)</option>
                <option value={6}>6 Hours (৬ ঘণ্টা)</option>
                <option value={24}>24 Hours / 1 Day (১ দিন)</option>
                <option value={72}>3 Days (৩ দিন)</option>
                <option value={168}>7 Days (৭ দিন)</option>
                <option value={720}>30 Days (৩০ দিন)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Max Reviews Allowed
              </label>
              <select
                value={inviteMaxUses}
                onChange={(e) => setInviteMaxUses(Number(e.target.value))}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold"
              >
                <option value={1}>1 Time (Single Customer)</option>
                <option value={3}>3 Uses</option>
                <option value={5}>5 Uses</option>
                <option value={25}>25 Uses</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Customer Name (Optional)
              </label>
              <input
                type="text"
                value={inviteCustomerName}
                onChange={(e) => setInviteCustomerName(e.target.value)}
                placeholder="যেমন: ফারিয়া আক্তার"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Customer Phone / WhatsApp
              </label>
              <input
                type="text"
                value={inviteCustomerPhone}
                onChange={(e) => setInviteCustomerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Order / Internal Note
              </label>
              <input
                type="text"
                value={inviteNote}
                onChange={(e) => setInviteNote(e.target.value)}
                placeholder="Order # বা নোট"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={isGeneratingInvite || products.length === 0}
              className="h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isGeneratingInvite ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Link2 className="w-3.5 h-3.5 text-[#CD9D3B]" />
              )}
              <span>Generate Link</span>
            </button>
          </div>
        </form>

        {/* Active & Historical Review Invite Links */}
        {reviewInvites.length > 0 && (
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {reviewInvites.map((inv) => {
              const isExpired = new Date(inv.expiresAt).getTime() <= nowMs;
              const isUsedUp = inv.usedCount >= inv.maxUses;
              const statusBadge = inv.isRevoked
                ? { text: "Revoked", cls: "bg-gray-100 text-gray-600" }
                : isUsedUp
                  ? { text: "Completed", cls: "bg-blue-50 text-blue-700" }
                  : isExpired
                    ? { text: "Expired", cls: "bg-red-50 text-red-600" }
                    : { text: "Active", cls: "bg-[#eff6f3] text-[#023F2F]" };

              const fullUrl = getInviteFullUrl(inv.token);
              const waPhone = (inv.customerPhone || "").replace(/[^0-9]/g, "");
              const waText = encodeURIComponent(
                `আসসালামু আলাইকুম${inv.customerName ? ` ${inv.customerName}` : ""}, "${inv.product?.name || "SMRI Atelier"}" প্রোডাক্টটি সম্পর্কে আপনার মূল্যবান রিভিউ দিতে নিচের লিংকে ক্লিক করুন:\n${fullUrl}`,
              );

              return (
                <div
                  key={inv.id}
                  className="p-3 rounded-xl border border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${statusBadge.cls}`}>
                        {statusBadge.text}
                      </span>
                      <span className="font-bold text-gray-900 truncate">
                        {inv.product?.name || "Product"}
                      </span>
                      {inv.customerName && (
                        <span className="text-gray-600">• {inv.customerName}</span>
                      )}
                      {inv.note && (
                        <span className="text-gray-400">({inv.note})</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
                      <span className="font-mono text-[#023F2F] truncate max-w-[260px]">
                        /review/{inv.token}
                      </span>
                      <span>
                        Used: <strong>{inv.usedCount}/{inv.maxUses}</strong>
                      </span>
                      <span>
                        Expires:{" "}
                        {new Date(inv.expiresAt).toLocaleString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void copyInviteLink(inv.token)}
                      className="h-8 px-2.5 rounded-lg bg-[#eff6f3] hover:bg-[#023F2F] text-[#023F2F] hover:text-white font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedToken === inv.token ? "Copied!" : "Copy"}</span>
                    </button>

                    <a
                      href={`https://wa.me/${waPhone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 px-2.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#0f7a38] hover:text-white font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        void onAction(
                          "patch",
                          `/admin/v1/review-invites/${inv.id}/revoke`,
                          {},
                          inv.isRevoked
                            ? "রিভিউ লিংক পুনরায় সক্রিয় হয়েছে"
                            : "রিভিউ লিংক নিষ্ক্রিয় করা হয়েছে",
                        )
                      }
                      className="h-8 px-2.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-700 font-semibold cursor-pointer"
                    >
                      {inv.isRevoked ? "Activate" : "Disable"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void onAction(
                          "delete",
                          `/admin/v1/review-invites/${inv.id}`,
                          undefined,
                          "রিভিউ লিংকটি মুছে ফেলা হয়েছে",
                        )
                      }
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Delete Link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3B. Admin Direct Review Manager */}
        <form
          onSubmit={handleAddAdminReview}
          className="p-4 rounded-xl bg-[#f9fbfa] border border-gray-200 space-y-3 text-xs"
        >
          <p className="font-bold text-gray-900 flex items-center gap-1.5 text-[13px]">
            <MessageSquarePlus className="w-4 h-4 text-[#023F2F]" />
            <span>Admin Direct Add Product Review</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Select Product *
              </label>
              <select
                required
                value={reviewProductId || products[0]?.id || ""}
                onChange={(e) => setReviewProductId(e.target.value)}
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg font-semibold text-[#023F2F]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — Tk {p.price}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Reviewer Name *
              </label>
              <input
                type="text"
                required
                value={reviewUserName}
                onChange={(e) => setReviewUserName(e.target.value)}
                placeholder="যেমন: সুমাইয়া ইসলাম"
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Star Rating *
              </label>
              <div className="h-9 px-2.5 bg-white border border-gray-300 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="cursor-pointer p-0.5"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= reviewRating
                            ? "fill-[#CD9D3B] text-[#CD9D3B]"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="font-bold text-[#023F2F]">
                  {reviewRating}.0
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-8">
              <label className="block font-bold text-gray-700 mb-1">
                Review Comment *
              </label>
              <input
                type="text"
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="কাপড়ের মান, সেলাই, ফিনিশিং বা ডেলিভারি অভিজ্ঞতা লিখুন..."
                className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
              />
            </div>

            <div className="lg:col-span-2 flex items-center h-9">
              <label className="flex items-center gap-2 font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewVerified}
                  onChange={(e) => setReviewVerified(e.target.checked)}
                  className="accent-[#023F2F] w-4 h-4"
                />
                <span>Verified Badge</span>
              </label>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                disabled={isSubmittingReview || products.length === 0}
                className="w-full h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSubmittingReview ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
                )}
                <span>Add Review</span>
              </button>
            </div>
          </div>
        </form>

        {reviews.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">
            এখনো কোনো প্রোডাক্টে রিভিউ যুক্ত হয়নি
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto text-xs">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3 rounded-xl border border-gray-200 flex items-start justify-between gap-3 bg-white"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {rev.product?.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={rev.product.image}
                      alt={rev.product.name}
                      className="w-10 h-12 rounded-md object-cover border border-gray-100 shrink-0"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <p className="font-bold text-[#023F2F] truncate">
                      {rev.product?.name || "Product"}
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-gray-900">
                        {rev.userName}
                      </span>
                      {rev.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#023F2F]" />
                      )}
                      <span className="flex items-center text-[#CD9D3B]">
                        {[...Array(rev.rating)].map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3 h-3 fill-[#CD9D3B]"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="text-gray-600 line-clamp-2">{rev.comment}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void onAction(
                      "delete",
                      `/admin/v1/reviews/${rev.id}`,
                      undefined,
                      "রিভিউটি মুছে ফেলা হয়েছে",
                    )
                  }
                  className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer shrink-0"
                  title="Delete Review"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
