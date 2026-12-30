"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Save,
  Loader2,
  KeyRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

export function AdminAccountTab() {
  const { user, updateAccountSecurity } = useAuth();
  const { showToast } = useStore();

  const [displayNameDraft, setDisplayName] = useState<string | null>(null);
  const [emailDraft, setEmail] = useState<string | null>(null);
  const [phoneDraft, setPhone] = useState<string | null>(null);
  const [addressDraft, setAddress] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const displayName = displayNameDraft ?? user?.name ?? "";
  const email = emailDraft ?? user?.email ?? "";
  const phone = phoneDraft ?? user?.phone ?? "";
  const address = addressDraft ?? user?.address ?? "";

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await updateAccountSecurity({
        displayName: displayName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      });
      if (!res.success) {
        showToast(res.message || "তথ্য আপডেট করা যায়নি", "error");
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      showToast("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি", "error");
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await updateAccountSecurity({
        currentPassword,
        newPassword,
      });
      if (res.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showToast(res.message || "পাসওয়ার্ড পরিবর্তন করা যায়নি", "error");
      }
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* 1. Admin Identity & Email */}
        <form
          onSubmit={handleSaveIdentity}
          className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4 text-xs"
        >
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
            <ShieldCheck className="w-5 h-5 text-[#023F2F]" />
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Admin Profile &amp; Login Email
              </h3>
              <p className="text-[11px] text-gray-500">
                আপনার নিজের নাম, লগইন ইমেইল ও মোবাইল নম্বর আপডেট করুন
              </p>
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Full Name *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Admin Login Email *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801..."
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Office Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
            />
          </div>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="h-10 px-5 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSavingProfile ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4 text-[#CD9D3B]" />
            )}
            <span>Save Email &amp; Profile</span>
          </button>
        </form>

        {/* 2. Admin Password Update */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-[#CD9D3B]" />
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Change Admin Password
                </h3>
                <p className="text-[11px] text-gray-500">
                  সিকিউরিটির জন্য আপনার বর্তমান ও নতুন পাসওয়ার্ড দিন
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="text-gray-500 hover:text-[#023F2F] p-1.5 cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPasswords ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Current Password *
            </label>
            <div className="relative">
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              New Password (Min 6 Characters) *
            </label>
            <div className="relative">
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">
              Confirm New Password *
            </label>
            <div className="relative">
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full h-10 pl-9 pr-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSavingPassword}
            className="h-10 px-5 bg-[#023F2F] hover:bg-[#01291e] text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSavingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4 text-[#CD9D3B]" />
            )}
            <span>Update Password</span>
          </button>
        </form>
      </div>
    </div>
  );
}
