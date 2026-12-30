"use client";

import React, { useState } from "react";
import {
  Palette,
  Truck,
  Globe,
  Upload,
  Loader2,
  Save,
  Plus,
  X,
  Gift,
} from "lucide-react";
import { SiteConfig, TrustFeatureItem } from "@/types/ecommerce";
import { uploadAdminImageFile } from "./adminTypes";

interface AdminBrandingTabProps {
  siteConfig: SiteConfig;
  onSaveSiteConfig: (patch: Partial<SiteConfig>) => Promise<boolean | void>;
  isSaving: boolean;
}

export function AdminBrandingTab({
  siteConfig,
  onSaveSiteConfig,
  isSaving,
}: AdminBrandingTabProps) {
  const [draft, setDraft] = useState<Partial<SiteConfig>>({});
  const form: SiteConfig = { ...siteConfig, ...draft };
  const setForm = (
    updater: SiteConfig | ((prev: SiteConfig) => SiteConfig),
  ) => {
    setDraft((prevDraft) => {
      const current = { ...siteConfig, ...prevDraft };
      const next =
        typeof updater === "function" ? updater(current) : updater;
      return next;
    });
  };
  const [newPayment, setNewPayment] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [faviconUploadError, setFaviconUploadError] = useState<string | null>(
    null,
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadingLogo(true);
    try {
      const url = await uploadAdminImageFile(file, {
        maxWidth: 420,
        quality: 0.9,
        preservePng: true,
      });
      setForm((prev) => ({ ...prev, logoUrl: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleFaviconUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFaviconUploadError(null);
    setUploadingFavicon(true);
    try {
      const url = await uploadAdminImageFile(file, {
        maxWidth: 256,
        quality: 0.92,
        preservePng: true,
      });
      setForm((prev) => ({ ...prev, faviconUrl: url }));
    } catch (err) {
      setFaviconUploadError(
        err instanceof Error ? err.message : "Favicon upload failed",
      );
    } finally {
      setUploadingFavicon(false);
      e.target.value = "";
    }
  };

  const handleAddPayment = () => {
    const val = newPayment.trim();
    if (!val) return;
    const current = form.paymentMethods || [];
    if (!current.includes(val)) {
      setForm((prev) => ({ ...prev, paymentMethods: [...current, val] }));
    }
    setNewPayment("");
  };

  const updateTrustFeature = (
    idx: number,
    key: keyof TrustFeatureItem,
    value: string,
  ) => {
    const next = [...(form.trustFeatures || [])];
    if (!next[idx]) return;
    next[idx] = { ...next[idx], [key]: value };
    setForm((prev) => ({ ...prev, trustFeatures: next }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeNum = (val: unknown, fallback = 0) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
    };
    const ok = await onSaveSiteConfig({
      brandName: (form.brandName || "SMRI Atelier").trim(),
      brandSubtitle: (form.brandSubtitle ?? "").trim(),
      siteTitle: (form.siteTitle ?? "").trim(),
      logoUrl: (form.logoUrl || "/brand-logo.png").trim(),
      faviconUrl: (form.faviconUrl || form.logoUrl || "/brand-logo.png").trim(),
      primaryColor: (form.primaryColor || "#023F2F").trim(),
      accentColor: (form.accentColor || "#CD9D3B").trim(),
      categoryBandColor: (form.categoryBandColor || "#436658").trim(),
      categoryBandTitle: (form.categoryBandTitle ?? "").trim(),
      deliveryFeeInsideDhaka: safeNum(form.deliveryFeeInsideDhaka, 70),
      deliveryFeeOutsideDhaka: safeNum(form.deliveryFeeOutsideDhaka, 130),
      freeDeliveryThreshold: safeNum(form.freeDeliveryThreshold, 0),
      isFreeDeliveryAll: Boolean(form.isFreeDeliveryAll),
      hotline: (form.hotline ?? "").trim(),
      whatsappNumber: (form.whatsappNumber ?? "").trim(),
      messengerUrl: (form.messengerUrl ?? "").trim(),
      email: (form.email ?? "").trim(),
      address: (form.address ?? "").trim(),
      facebookUrl: (form.facebookUrl ?? "").trim(),
      instagramUrl: (form.instagramUrl ?? "").trim(),
      youtubeUrl: (form.youtubeUrl ?? "").trim(),
      footerAbout: (form.footerAbout ?? "").trim(),
      footerCopyright: (form.footerCopyright ?? "").trim(),
      footerSubtext: (form.footerSubtext ?? "").trim(),
      paymentMethods: (form.paymentMethods || []).filter(Boolean),
      trustFeatures: (form.trustFeatures || []).map((tf) => ({
        icon: (tf.icon || "shield").trim(),
        title: (tf.title || "").trim(),
        subtitle: (tf.subtitle || "").trim(),
      })),
    });
    if (ok !== false) {
      setDraft({});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Brand Identity, Logo & Colors */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Brand Name, Logo &amp; Theme Colors
              </h3>
              <p className="text-xs text-gray-500">
                লোগো, সাইটের নাম, সাবটাইটেল এবং থিম কালার সরাসরি পরিবর্তন করুন
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="h-9 px-4 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-[#CD9D3B]" />
            )}
            <span>Save All Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-4 space-y-3">
            <label className="block text-xs font-bold text-gray-700">
              Current Store Logo Preview
            </label>
            <div className="p-4 rounded-xl border border-dashed border-gray-300 bg-[#f9fbfa] flex flex-col items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.logoUrl || "/brand-logo.png"}
                alt="Logo Preview"
                className="h-16 object-contain"
              />
              <label className="h-8 px-3 rounded-lg bg-white border border-gray-300 hover:border-[#023F2F] text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5 cursor-pointer">
                {uploadingLogo ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#023F2F]" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#023F2F]" />
                )}
                <span>{uploadingLogo ? "Uploading..." : "Upload Logo File"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {uploadError && (
                <p className="text-[11px] text-red-600">{uploadError}</p>
              )}
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Or Logo Image URL / Path
              </label>
              <input
                type="text"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="w-full h-9 px-3 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
            </div>

            {/* Browser Tab Favicon Control */}
            <div className="pt-2 border-t border-gray-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-gray-700">
                  Browser Favicon Icon
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      faviconUrl: prev.logoUrl || "/brand-logo.png",
                    }))
                  }
                  className="text-[11px] font-bold text-[#023F2F] hover:underline cursor-pointer"
                >
                  Use Store Logo
                </button>
              </div>
              <div className="p-3 rounded-xl border border-dashed border-gray-300 bg-[#f9fbfa] flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.faviconUrl || form.logoUrl || "/brand-logo.png"}
                  alt="Favicon Preview"
                  className="w-9 h-9 object-contain rounded-md border border-gray-200 bg-white p-1 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <label className="h-7 px-2.5 rounded-lg bg-white border border-gray-300 hover:border-[#023F2F] text-[11px] font-semibold text-gray-700 inline-flex items-center gap-1.5 cursor-pointer">
                    {uploadingFavicon ? (
                      <Loader2 className="w-3 h-3 animate-spin text-[#023F2F]" />
                    ) : (
                      <Upload className="w-3 h-3 text-[#023F2F]" />
                    )}
                    <span>
                      {uploadingFavicon
                        ? "Uploading..."
                        : "Upload Favicon (.png/.ico/.svg)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingFavicon}
                      onChange={handleFaviconUpload}
                      className="hidden"
                    />
                  </label>
                  {faviconUploadError && (
                    <p className="text-[10px] text-red-600">
                      {faviconUploadError}
                    </p>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={form.faviconUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, faviconUrl: e.target.value })
                }
                placeholder="/brand-logo.png বা ইমেজ URL দিন"
                className="w-full h-9 px-3 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
            </div>
          </div>

          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Website Brand Name *
              </label>
              <input
                type="text"
                required
                value={form.brandName}
                onChange={(e) =>
                  setForm({ ...form, brandName: e.target.value })
                }
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Brand Tagline / Subtitle
              </label>
              <input
                type="text"
                value={form.brandSubtitle}
                onChange={(e) =>
                  setForm({ ...form, brandSubtitle: e.target.value })
                }
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Browser Tab Title (ওয়েবসাইটের ট্যাব টাইটেল)
              </label>
              <input
                type="text"
                value={form.siteTitle || ""}
                onChange={(e) =>
                  setForm({ ...form, siteTitle: e.target.value })
                }
                placeholder="যেমন: আমার ব্র্যান্ড নাম | প্রিমিয়াম কালেকশন (খালি রাখলে Brand Name + Subtitle দেখাবে)"
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <p className="mt-1.5 text-[11px] text-gray-500">
                প্রিভিউ (হোম পেজ ট্যাব):{" "}
                <span className="font-semibold text-[#023F2F]">
                  {(form.siteTitle || "").trim() ||
                    ((form.brandSubtitle || "").trim()
                      ? `${(form.brandName || "Brand").trim()} | ${(form.brandSubtitle || "").trim()}`
                      : (form.brandName || "Brand").trim())}
                </span>{" "}
                • সাব-পেজ:{" "}
                <span className="font-semibold text-[#023F2F]">
                  Page Name | {(form.brandName || "Brand").trim()}
                </span>
              </p>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Category Strip Heading
              </label>
              <input
                type="text"
                value={form.categoryBandTitle}
                onChange={(e) =>
                  setForm({ ...form, categoryBandTitle: e.target.value })
                }
                className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Primary Color
                </label>
                <div className="flex items-center gap-1.5 border border-gray-300 rounded-lg p-1 bg-white">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) =>
                      setForm({ ...form, primaryColor: e.target.value })
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                  <span className="text-[10px] font-mono">
                    {form.primaryColor}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Gold Accent
                </label>
                <div className="flex items-center gap-1.5 border border-gray-300 rounded-lg p-1 bg-white">
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) =>
                      setForm({ ...form, accentColor: e.target.value })
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                  <span className="text-[10px] font-mono">
                    {form.accentColor}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Band Color
                </label>
                <div className="flex items-center gap-1.5 border border-gray-300 rounded-lg p-1 bg-white">
                  <input
                    type="color"
                    value={form.categoryBandColor}
                    onChange={(e) =>
                      setForm({ ...form, categoryBandColor: e.target.value })
                    }
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                  <span className="text-[10px] font-mono">
                    {form.categoryBandColor}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Delivery Fee & Storewide Free Delivery Control */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <Truck className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Delivery Charge &amp; Free Delivery Control
            </h3>
            <p className="text-xs text-gray-500">
              ডেলিভারি ফি নির্ধারণ করুন অথবা এক ক্লিকেই পুরো সাইটে ফ্রি ডেলিভারি চালু/বন্ধ করুন
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl border-2 border-[#023F2F]/25 bg-[#eff6f3] cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#023F2F] text-white flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#CD9D3B]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#023F2F]">
                সকল প্রোডাক্টে ফ্রি ডেলিভারি চালু করুন (Storewide Free Delivery)
              </p>
              <p className="text-xs text-gray-600">
                এটি চালু থাকলে অর্ডারের পরিমাণ যাই হোক না কেন ডেলিভারি চার্জ ০ টাকা দেখাবে ও চার্জ হবে না।
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={form.isFreeDeliveryAll}
            onChange={(e) =>
              setForm({ ...form, isFreeDeliveryAll: e.target.checked })
            }
            className="w-5 h-5 accent-[#023F2F] cursor-pointer shrink-0"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Inside Dhaka Delivery Fee (Tk)
            </label>
            <input
              type="number"
              min={0}
              value={form.deliveryFeeInsideDhaka}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryFeeInsideDhaka: Number(e.target.value) || 0,
                })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Outside Dhaka Delivery Fee (Tk)
            </label>
            <input
              type="number"
              min={0}
              value={form.deliveryFeeOutsideDhaka}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryFeeOutsideDhaka: Number(e.target.value) || 0,
                })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Free Delivery Over Amount (Tk, 0 = Off)
            </label>
            <input
              type="number"
              min={0}
              value={form.freeDeliveryThreshold}
              onChange={(e) =>
                setForm({
                  ...form,
                  freeDeliveryThreshold: Number(e.target.value) || 0,
                })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
            />
          </div>
        </div>
      </div>

      {/* 3. Contact, Social & Footer Settings */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <Globe className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Footer, Contact Info, Socials &amp; Trust Bar
            </h3>
            <p className="text-xs text-gray-500">
              ফুটারের টেক্সট, কন্টাক্ট নম্বর, হোয়াটসঅ্যাপ ও পেমেন্ট ব্যাজ আপডেট করুন
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Hotline Phone
            </label>
            <input
              type="text"
              value={form.hotline}
              onChange={(e) => setForm({ ...form, hotline: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Messenger URL
            </label>
            <input
              type="text"
              value={form.messengerUrl}
              onChange={(e) =>
                setForm({ ...form, messengerUrl: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Support Email
            </label>
            <input
              type="text"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-bold text-gray-700 mb-1">
              Store Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Facebook URL
            </label>
            <input
              type="text"
              value={form.facebookUrl}
              onChange={(e) =>
                setForm({ ...form, facebookUrl: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Instagram URL
            </label>
            <input
              type="text"
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              YouTube URL
            </label>
            <input
              type="text"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block font-bold text-gray-700 mb-1">
              Footer About Text
            </label>
            <textarea
              rows={2}
              value={form.footerAbout}
              onChange={(e) =>
                setForm({ ...form, footerAbout: e.target.value })
              }
              className="w-full p-2.5 border border-gray-300 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-bold text-gray-700 mb-1">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={form.footerCopyright}
              onChange={(e) =>
                setForm({ ...form, footerCopyright: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Footer Subtext
            </label>
            <input
              type="text"
              value={form.footerSubtext}
              onChange={(e) =>
                setForm({ ...form, footerSubtext: e.target.value })
              }
              className="w-full h-10 px-3 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* Payment Badges */}
        <div className="space-y-2 pt-2 border-t border-gray-100 text-xs">
          <label className="block font-bold text-gray-700">
            Footer Payment Method Badges
          </label>
          <div className="flex flex-wrap gap-2">
            {(form.paymentMethods || []).map((pm) => (
              <span
                key={pm}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#eff6f3] text-[#023F2F] font-semibold"
              >
                {pm}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      paymentMethods: (prev.paymentMethods || []).filter(
                        (p) => p !== pm,
                      ),
                    }))
                  }
                  className="hover:text-red-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-xs pt-1">
            <input
              type="text"
              value={newPayment}
              onChange={(e) => setNewPayment(e.target.value)}
              placeholder="e.g. Upay"
              className="flex-1 h-9 px-3 border border-gray-300 rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddPayment}
              className="h-9 px-3 rounded-lg bg-[#023F2F] text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Trust Features */}
        {form.trustFeatures && form.trustFeatures.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-gray-100 text-xs">
            <label className="block font-bold text-gray-700">
              Bottom Trust Features Bar
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {form.trustFeatures.map((tf, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-gray-200 bg-gray-50 space-y-2"
                >
                  <input
                    type="text"
                    value={tf.title}
                    onChange={(e) =>
                      updateTrustFeature(idx, "title", e.target.value)
                    }
                    placeholder="Title"
                    className="w-full h-8 px-2 bg-white border border-gray-300 rounded font-bold"
                  />
                  <input
                    type="text"
                    value={tf.subtitle}
                    onChange={(e) =>
                      updateTrustFeature(idx, "subtitle", e.target.value)
                    }
                    placeholder="Subtitle"
                    className="w-full h-8 px-2 bg-white border border-gray-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="h-10 px-6 bg-[#023F2F] hover:bg-[#01291e] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4 text-[#CD9D3B]" />
            )}
            <span>Save All Branding, Delivery &amp; Footer Changes</span>
          </button>
        </div>
      </div>
    </form>
  );
}
