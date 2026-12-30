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
} from "lucide-react";
import { CategoryItem, Product } from "@/types/ecommerce";
import { AdminReviewRecord, readImageFileAsDataUrl } from "./adminTypes";

interface AdminCatalogTabProps {
  categories: CategoryItem[];
  products: Product[];
  reviews: AdminReviewRecord[];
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
  onAction,
}: AdminCatalogTabProps) {
  const [busy, setBusy] = useState(false);

  // Admin Review Manager state
  const [reviewProductId, setReviewProductId] = useState<string>(
    products[0]?.id || "",
  );
  const [reviewUserName, setReviewUserName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewVerified, setReviewVerified] = useState(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catImage, setCatImage] = useState(
    "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=700&auto=format&fit=crop&q=85",
  );
  const [catOrder, setCatOrder] = useState(10);

  // Product modal / form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");

  const [pName, setPName] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pPrice, setPPrice] = useState(1050);
  const [pOrigPrice, setPOrigPrice] = useState(1450);
  const [pStock, setPStock] = useState(25);
  const [pFabric, setPFabric] = useState("Original Dubai Cherry");
  const [pImage, setPImage] = useState("");
  const [pSizes, setPSizes] = useState("৫০, ৫২, ৫৪, ৫৬");
  const [pDesc, setPDesc] = useState("");
  const [pIsNew, setPIsNew] = useState(true);
  const [pIsTopSelling, setPIsTopSelling] = useState(false);
  const [pIsFeatured, setPIsFeatured] = useState(false);

  const openNewProductForm = () => {
    setEditingProductId(null);
    setPName("");
    setPCategoryId(categories[0]?.id || "");
    setPPrice(1050);
    setPOrigPrice(1450);
    setPStock(25);
    setPFabric("Original Dubai Cherry");
    setPImage("");
    setPSizes("৫০, ৫২, ৫৪, ৫৬");
    setPDesc("");
    setPIsNew(true);
    setPIsTopSelling(false);
    setPIsFeatured(false);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPCategoryId(p.categoryId || categories[0]?.id || "");
    setPPrice(p.price);
    setPOrigPrice(p.originalPrice || p.price);
    setPStock(p.stockCount ?? 25);
    setPFabric(p.fabric || "");
    setPImage(p.image);
    setPSizes((p.sizes || ["৫০", "৫২", "৫৪", "৫৬"]).join(", "));
    setPDesc(p.description || "");
    setPIsNew(Boolean(p.isNew));
    setPIsTopSelling(Boolean(p.isTopSelling));
    setPIsFeatured(Boolean(p.isFeatured));
    setShowProductForm(true);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !catImage.trim()) return;
    setBusy(true);
    try {
      const ok = await onAction(
        "post",
        "/admin/v1/categories",
        {
          name: catName.trim(),
          slug: catSlug.trim() || undefined,
          image: catImage.trim(),
          sortOrder: Number(catOrder) || 0,
          isActive: true,
          showInStrip: true,
        },
        "নতুন ক্যাটাগরি যুক্ত হয়েছে",
      );
      if (ok) {
        setCatName("");
        setCatSlug("");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pCategoryId || !pImage.trim()) return;
    setBusy(true);
    try {
      const sizeArray = pSizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name: pName.trim(),
        categoryId: pCategoryId,
        price: Number(pPrice) || 100,
        originalPrice:
          Number(pOrigPrice) > Number(pPrice) ? Number(pOrigPrice) : null,
        stockCount: Number(pStock) || 0,
        inStock: (Number(pStock) || 0) > 0,
        fabric: pFabric.trim() || null,
        image: pImage.trim(),
        images: [pImage.trim()],
        sizes: sizeArray.length > 0 ? sizeArray : ["Free Size"],
        description: pDesc.trim() || null,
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
              নতুন ক্যাটাগরি যোগ করুন, ছবি আপলোড করুন অথবা দৃশ্যমানতা পরিবর্তন করুন
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddCategory}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl bg-[#f9fbfa] border border-gray-200/80 text-xs items-end"
        >
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Hijab & Niqab"
              className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Slug (Optional)
            </label>
            <input
              type="text"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="hijab-niqab"
              className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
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
            <label className="h-9 px-2.5 bg-white border border-gray-300 rounded-lg flex items-center cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    try {
                      setCatImage(await readImageFileAsDataUrl(f));
                    } catch (err) {
                      alert(err instanceof Error ? err.message : "Upload failed");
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
              className="flex-1 h-9 px-3 bg-[#023F2F] text-white font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              <span>Add</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 text-xs"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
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
                <label className="block font-bold mb-1">Fabric / Material</label>
                <input
                  type="text"
                  value={pFabric}
                  onChange={(e) => setPFabric(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Sale Price (Tk) *</label>
                <input
                  type="number"
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(Number(e.target.value) || 0)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Original Price (Tk)</label>
                <input
                  type="number"
                  value={pOrigPrice}
                  onChange={(e) => setPOrigPrice(Number(e.target.value) || 0)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Stock Count</label>
                <input
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(Number(e.target.value) || 0)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-2 flex gap-2 items-end">
                <div className="flex-1">
                  <label className="block font-bold mb-1">Image URL *</label>
                  <input
                    type="text"
                    required
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                  />
                </div>
                <label className="h-9 px-3 bg-white border border-gray-300 rounded-lg flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        try {
                          setPImage(await readImageFileAsDataUrl(f));
                        } catch (err) {
                          alert(err instanceof Error ? err.message : "Upload failed");
                        }
                      }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block font-bold mb-1">
                  Sizes (comma separated)
                </label>
                <input
                  type="text"
                  value={pSizes}
                  onChange={(e) => setPSizes(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-200">
              <div className="flex flex-wrap gap-4">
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
                disabled={busy}
                className="h-9 px-5 bg-[#023F2F] text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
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

      {/* 3. ADMIN PRODUCT REVIEWS CONTROL (ADD / MANAGE REVIEWS FOR ANY PRODUCT) */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <MessageSquarePlus className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Product Reviews Control ({reviews.length})
              </h3>
              <p className="text-xs text-gray-500">
                যেকোনো প্রোডাক্টের জন্য অ্যাডমিন থেকে সরাসরি রিভিউ যুক্ত বা পরিচালনা করুন
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAddAdminReview}
          className="p-4 rounded-xl bg-[#f9fbfa] border border-gray-200 space-y-3 text-xs"
        >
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
