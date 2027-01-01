"use client";

import React, { useState } from "react";
import {
  PackageCheck,
  Tag,
  HelpCircle,
  Users,
  Plus,
  Trash2,
  Send,
  Edit3,
  KeyRound,
  X,
  Loader2,
} from "lucide-react";
import { OrderRecord } from "@/types/ecommerce";
import { AdminCoupon, AdminQuestionRecord, AdminUserRecord } from "./adminTypes";

interface AdminOperationsTabProps {
  orders: OrderRecord[];
  coupons: AdminCoupon[];
  questions: AdminQuestionRecord[];
  users: AdminUserRecord[];
  onAction: (
    method: "post" | "patch" | "delete",
    url: string,
    body?: Record<string, unknown>,
    successMsg?: string,
  ) => Promise<boolean>;
}

export function AdminOperationsTab({
  orders,
  coupons,
  questions,
  users,
  onAction,
}: AdminOperationsTabProps) {
  const [couponCode, setCouponCode] = useState("");
  const [couponPercent, setCouponPercent] = useState(10);
  const [couponMin, setCouponMin] = useState(0);
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [courierDrafts, setCourierDrafts] = useState<Record<string, string>>({});
  const [busyQuestionId, setBusyQuestionId] = useState<string | null>(null);

  // Admin edit user / reset user password state
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPhone, setUPhone] = useState("");
  const [uAddress, setUAddress] = useState("");
  const [uRole, setURole] = useState<"user" | "admin">("user");
  const [uStatus, setUStatus] = useState("active");
  const [uNewPassword, setUNewPassword] = useState("");
  const [isSavingUser, setIsSavingUser] = useState(false);

  const openEditUser = (u: AdminUserRecord) => {
    setEditingUser(u);
    setUName(u.displayName || `${u.firstName} ${u.lastName}`.trim());
    setUEmail(u.email || "");
    setUPhone(u.phone || "");
    setUAddress(u.address || "");
    setURole(u.role);
    setUStatus(u.status || "active");
    setUNewPassword("");
  };

  const handleSaveUserByAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setIsSavingUser(true);
    try {
      const payload: Record<string, unknown> = {
        displayName: uName.trim(),
        role: uRole,
        status: uStatus,
      };
      if (uEmail.trim()) payload.email = uEmail.trim();
      if (uPhone.trim()) payload.phone = uPhone.trim();
      if (uAddress.trim()) payload.address = uAddress.trim();
      if (uNewPassword.trim()) payload.newPassword = uNewPassword.trim();

      const ok = await onAction(
        "patch",
        `/admin/v1/users/${editingUser.id}`,
        payload,
        "ইউজার তথ্য ও পাসওয়ার্ড আপডেট হয়েছে",
      );
      if (ok) {
        setEditingUser(null);
        setUNewPassword("");
      }
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const ok = await onAction(
      "post",
      "/admin/v1/coupons",
      {
        code: couponCode.trim().toUpperCase(),
        discountPercent: Number(couponPercent) || 10,
        minOrderAmount: Number(couponMin) || 0,
        isActive: true,
      },
      "নতুন কুপন কোড তৈরি হয়েছে",
    );
    if (ok) setCouponCode("");
  };

  return (
    <div className="space-y-6">
      {/* 1. ORDERS MANAGEMENT */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <PackageCheck className="w-5 h-5 text-[#023F2F]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">
              Customer Orders ({orders.length})
            </h3>
            <p className="text-xs text-gray-500">
              অর্ডারের স্ট্যাটাস ও কুরিয়ার আপডেট করুন
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="border border-gray-200 rounded-xl p-4 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
                <div>
                  <span className="font-black text-sm text-[#023F2F]">
                    #{ord.orderNumber}
                  </span>
                  <span className="ml-2 text-gray-500">
                    {ord.customerName} ({ord.customerPhone})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-gray-900">
                    Tk {ord.grandTotal.toLocaleString()} (Delivery: Tk{" "}
                    {ord.deliveryFee})
                  </span>
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      void onAction(
                        "patch",
                        `/admin/v1/orders/${ord.id}/status`,
                        { status: e.target.value },
                        "অর্ডার স্ট্যাটাস আপডেট হয়েছে",
                      )
                    }
                    className="h-8 px-2 bg-[#eff6f3] border border-[#023F2F]/20 rounded-lg font-bold text-[#023F2F] cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-gray-600">
                  <strong>Address:</strong> {ord.customerAddress} •{" "}
                  <strong>Payment:</strong> {ord.paymentMethod.toUpperCase()}
                  {ord.transactionId ? ` (${ord.transactionId})` : ""}
                </p>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={courierDrafts[ord.id] ?? ord.courierName ?? ""}
                    onChange={(e) =>
                      setCourierDrafts((prev) => ({
                        ...prev,
                        [ord.id]: e.target.value,
                      }))
                    }
                    placeholder="Courier / Tracking"
                    className="h-8 px-2.5 border border-gray-300 rounded-lg w-40"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void onAction(
                        "patch",
                        `/admin/v1/orders/${ord.id}/status`,
                        {
                          status: ord.status,
                          courierName: courierDrafts[ord.id] || null,
                        },
                        "কুরিয়ার তথ্য সংরক্ষিত হয়েছে",
                      )
                    }
                    className="h-8 px-2.5 bg-[#023F2F] text-white font-bold rounded-lg cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void onAction(
                        "delete",
                        `/admin/v1/orders/${ord.id}`,
                        undefined,
                        "অর্ডার মুছে ফেলা হয়েছে",
                      )
                    }
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. COUPONS & Q&A */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Tag className="w-4 h-4 text-[#023F2F]" />
            <h3 className="text-sm font-bold text-gray-900">
              Promo Coupons ({coupons.length})
            </h3>
          </div>

          <form
            onSubmit={handleCreateCoupon}
            className="flex flex-wrap gap-2 text-xs"
          >
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="CODE (e.g. EID15)"
              className="flex-1 h-9 px-2.5 border border-gray-300 rounded-lg uppercase"
            />
            <input
              type="number"
              min={1}
              max={90}
              value={couponPercent}
              onChange={(e) => setCouponPercent(Number(e.target.value) || 10)}
              placeholder="%"
              className="w-16 h-9 px-2 border border-gray-300 rounded-lg"
            />
            <input
              type="number"
              min={0}
              value={couponMin}
              onChange={(e) => setCouponMin(Number(e.target.value) || 0)}
              placeholder="Min Tk"
              className="w-24 h-9 px-2 border border-gray-300 rounded-lg"
            />
            <button
              type="submit"
              className="h-9 px-3 bg-[#023F2F] text-white font-bold rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#CD9D3B]" />
              <span>Add</span>
            </button>
          </form>

          <div className="space-y-2 text-xs">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200"
              >
                <div>
                  <span className="font-black text-[#023F2F]">{c.code}</span>
                  <span className="ml-2 text-gray-600">
                    {c.discountPercent}% OFF (Min Tk {c.minOrderAmount})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void onAction("patch", `/admin/v1/coupons/${c.id}`, {
                        isActive: !c.isActive,
                      })
                    }
                    className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                      c.isActive
                        ? "bg-[#eff6f3] text-[#023F2F]"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {c.isActive ? "Active" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void onAction("delete", `/admin/v1/coupons/${c.id}`)
                    }
                    className="text-red-500 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <HelpCircle className="w-4 h-4 text-[#023F2F]" />
            <h3 className="text-sm font-bold text-gray-900">
              Customer Product Questions ({questions.length})
            </h3>
          </div>

          {questions.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">
              এখনো কোনো প্রশ্ন আসেনি
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto text-xs">
              {questions.map((q) => {
                const draftValue = answerDrafts[q.id] ?? q.answer ?? "";
                const isBusy = busyQuestionId === q.id;
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-gray-200 bg-[#f9fbfa] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-white border border-gray-200 text-[10px] font-bold text-[#023F2F] truncate max-w-[200px]">
                            {q.product?.name || "Product"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              q.answer
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {q.answer ? "Answered" : "Pending Reply"}
                          </span>
                        </div>
                        <p className="font-bold text-gray-900 pt-1 leading-relaxed">
                          &ldquo;{q.question}&rdquo;
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyQuestionId(q.id);
                          try {
                            await onAction(
                              "delete",
                              `/admin/v1/questions/${q.id}`,
                              undefined,
                              "প্রশ্নটি মুছে ফেলা হয়েছে",
                            );
                          } finally {
                            setBusyQuestionId(null);
                          }
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                        aria-label="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={draftValue}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="ক্রেতার প্রশ্নের উত্তর লিখুন..."
                        className="flex-1 h-9 px-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#023F2F]"
                      />
                      <button
                        type="button"
                        disabled={isBusy || !draftValue.trim()}
                        onClick={async () => {
                          const cleanAnswer = draftValue.trim();
                          if (!cleanAnswer) return;
                          setBusyQuestionId(q.id);
                          try {
                            await onAction(
                              "patch",
                              `/admin/v1/questions/${q.id}`,
                              { answer: cleanAnswer },
                              "প্রশ্নের উত্তর সংরক্ষিত হয়েছে",
                            );
                          } finally {
                            setBusyQuestionId(null);
                          }
                        }}
                        className="h-9 px-3.5 bg-[#023F2F] hover:bg-[#01291e] disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5 text-[#CD9D3B]" />
                        )}
                        <span>{q.answer ? "Update" : "Reply"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. USERS LIST + ADMIN EDIT & PASSWORD RESET */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#023F2F]" />
            <h3 className="text-sm font-bold text-gray-900">
              Registered Customers &amp; Account Control ({users.length})
            </h3>
          </div>
          <span className="text-[11px] text-gray-500">
            ইউজার এডিট ও পাসওয়ার্ড রিসেট করুন
          </span>
        </div>

        {editingUser && (
          <form
            onSubmit={handleSaveUserByAdmin}
            className="p-4 rounded-xl bg-[#f9fbfa] border-2 border-[#023F2F]/20 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h4 className="font-bold text-sm text-[#023F2F] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#CD9D3B]" />
                <span>
                  Edit User &amp; Password:{" "}
                  {editingUser.displayName || editingUser.firstName}
                </span>
              </h4>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Phone Number</label>
                <input
                  type="text"
                  value={uPhone}
                  onChange={(e) => setUPhone(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Role</label>
                <select
                  value={uRole}
                  onChange={(e) =>
                    setURole(e.target.value as "user" | "admin")
                  }
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                >
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Account Status</label>
                <select
                  value={uStatus}
                  onChange={(e) => setUStatus(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">
                  New Password (Optional, Min 6)
                </label>
                <input
                  type="text"
                  minLength={6}
                  value={uNewPassword}
                  onChange={(e) => setUNewPassword(e.target.value)}
                  placeholder="Leave blank to keep existing"
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-bold mb-1">Address</label>
                <input
                  type="text"
                  value={uAddress}
                  onChange={(e) => setUAddress(e.target.value)}
                  className="w-full h-9 px-2.5 bg-white border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="h-9 px-4 border border-gray-300 bg-white rounded-lg font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingUser}
                className="h-9 px-5 bg-[#023F2F] text-white font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSavingUser && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save User &amp; Password</span>
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Contact</th>
                <th className="py-2 pr-3">Orders / Activity</th>
                <th className="py-2 pr-3">Status &amp; Role</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-bold text-gray-900">
                    {u.displayName || `${u.firstName} ${u.lastName}`}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">
                    {u.phone || u.email}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-600">
                    {u._count.orders} orders • {u._count.activities} activities •{" "}
                    {u._count.deviceSessions} devices
                  </td>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          u.status === "active"
                            ? "bg-[#eff6f3] text-[#023F2F]"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.status}
                      </span>
                      <select
                        value={u.role}
                        onChange={(e) =>
                          void onAction(
                            "patch",
                            `/admin/v1/users/${u.id}/role`,
                            { role: e.target.value },
                            "ইউজার রোল আপডেট হয়েছে",
                          )
                        }
                        className="h-7 px-2 border border-gray-300 rounded bg-white font-semibold"
                      >
                        <option value="user">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => openEditUser(u)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#eff6f3] hover:bg-[#e1efe9] text-[#023F2F] font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit / Password</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
