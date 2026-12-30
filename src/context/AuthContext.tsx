"use client";

import React, { createContext, useContext, useState } from "react";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { UserProfile } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";

interface MergedDeviceSummary {
  activitiesRestored: number;
  cartItemsMerged: number;
  wishlistMerged: number;
  ordersLinked: number;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  lastMergedSummary: MergedDeviceSummary | null;
  login: (
    identifier: string,
    password: string,
  ) => Promise<{
    success: boolean;
    message?: string;
    role?: string;
    mergedSummary?: MergedDeviceSummary;
  }>;
  register: (
    name: string,
    identifier: string,
    password: string,
    address?: string,
  ) => Promise<{
    success: boolean;
    message?: string;
    mergedSummary?: MergedDeviceSummary;
  }>;
  updateProfile: (payload: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    phone?: string;
    address?: string;
    bio?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  updateAccountSecurity: (payload: {
    displayName?: string;
    email?: string;
    phone?: string;
    address?: string;
    bio?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setUserState, refreshBootstrap, showToast, isSessionLoading } =
    useStore();
  const [isMutatingAuth, setIsMutatingAuth] = useState(false);
  const [lastMergedSummary, setLastMergedSummary] =
    useState<MergedDeviceSummary | null>(null);

  const login = async (identifier: string, password: string) => {
    if (!identifier.trim() || !password.trim()) {
      return {
        success: false,
        message: "অনুগ্রহ করে ইমেইল/মোবাইল নম্বর এবং পাসওয়ার্ড দিন",
      };
    }

    setIsMutatingAuth(true);
    try {
      const res = await axiosInstance.post("/auth/v1/login", {
        identifier: identifier.trim(),
        password,
      });
      const payload = res.data?.data;
      if (payload?.user) {
        setUserState(payload.user);
      }
      const merged: MergedDeviceSummary | undefined = payload?.mergedSummary;
      if (merged) {
        setLastMergedSummary(merged);
      }
      await refreshBootstrap();

      if (
        merged &&
        (merged.activitiesRestored > 0 ||
          merged.cartItemsMerged > 0 ||
          merged.ordersLinked > 0)
      ) {
        showToast(
          `স্বাগতম! আপনার ডিভাইস থেকে পূর্বের ${merged.activitiesRestored}টি অ্যাক্টিভিটি ও ${merged.ordersLinked}টি অর্ডার রিস্টোর হয়েছে।`,
        );
      } else {
        showToast(`স্বাগতম, ${payload?.user?.name || "সম্মানিত ক্রেতা"}!`);
      }

      return {
        success: true,
        role: payload?.user?.role,
        mergedSummary: merged,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(
          err,
          "সাইন ইন করা যায়নি, তথ্য যাচাই করুন",
        ),
      };
    } finally {
      setIsMutatingAuth(false);
    }
  };

  const register = async (
    name: string,
    identifier: string,
    password: string,
    address?: string,
  ) => {
    if (!name.trim() || !identifier.trim() || password.length < 6) {
      return {
        success: false,
        message:
          "পূর্ণ নাম, মোবাইল/ইমেইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন",
      };
    }

    setIsMutatingAuth(true);
    try {
      const res = await axiosInstance.post("/auth/v1/register", {
        fullName: name.trim(),
        identifier: identifier.trim(),
        password,
        ...(address?.trim() ? { address: address.trim() } : {}),
      });
      const payload = res.data?.data;
      if (payload?.user) {
        setUserState(payload.user);
      }
      const merged: MergedDeviceSummary | undefined = payload?.mergedSummary;
      if (merged) {
        setLastMergedSummary(merged);
      }
      await refreshBootstrap();
      showToast("অ্যাকাউন্ট তৈরি এবং ডিভাইসের পূর্ববর্তী অ্যাক্টিভিটি যুক্ত হয়েছে!");

      return {
        success: true,
        mergedSummary: merged,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, "অ্যাকাউন্ট তৈরি করা যায়নি"),
      };
    } finally {
      setIsMutatingAuth(false);
    }
  };

  const updateProfile = async (payload: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    phone?: string;
    address?: string;
    bio?: string;
  }) => {
    setIsMutatingAuth(true);
    try {
      const res = await axiosInstance.patch("/auth/v1/profile", payload);
      if (res.data?.data) {
        setUserState(res.data.data);
      }
      await refreshBootstrap();
      showToast("আপনার প্রোফাইল তথ্য সংরক্ষিত হয়েছে");
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, "প্রোফাইল আপডেট করা যায়নি"),
      };
    } finally {
      setIsMutatingAuth(false);
    }
  };

  const updateAccountSecurity = async (payload: {
    displayName?: string;
    email?: string;
    phone?: string;
    address?: string;
    bio?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    setIsMutatingAuth(true);
    try {
      const res = await axiosInstance.patch(
        "/auth/v1/account-security",
        payload,
      );
      if (res.data?.data) {
        setUserState(res.data.data);
      }
      await refreshBootstrap();
      showToast(
        payload.newPassword
          ? "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!"
          : "অ্যাকাউন্ট তথ্য ও ইমেইল সফলভাবে আপডেট হয়েছে!",
        "success",
      );
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, "অ্যাকাউন্ট সেটিংস আপডেট করা যায়নি"),
      };
    } finally {
      setIsMutatingAuth(false);
    }
  };

  const logout = async () => {
    setIsMutatingAuth(true);
    try {
      await axiosInstance.post("/auth/v1/logout");
      setUserState(null);
      setLastMergedSummary(null);
      await refreshBootstrap();
      showToast("সফলভাবে সাইন আউট হয়েছে");
    } finally {
      setIsMutatingAuth(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthLoading: isSessionLoading || isMutatingAuth,
        lastMergedSummary,
        login,
        register,
        updateProfile,
        updateAccountSecurity,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
