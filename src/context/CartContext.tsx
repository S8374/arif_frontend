"use client";

import React, { createContext, useContext, useState } from "react";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { CartItem, Product } from "@/types/ecommerce";
import { useStore } from "@/context/StoreContext";

export interface AddToCartOptions {
  selectedSize?: string;
  selectedColor?: string;
  selectedOption?: string;
  unitPrice?: number;
}

interface CartContextType {
  cart: CartItem[];
  wishlist: string[];
  addToCart: (
    product: Product,
    quantity?: number,
    options?: AddToCartOptions,
  ) => Promise<void>;
  removeFromCart: (
    productId: string,
    selectedSize?: string,
    selectedOption?: string,
    itemId?: string,
  ) => Promise<void>;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedSize?: string,
    selectedOption?: string,
    itemId?: string,
  ) => Promise<void>;
  updateCartItemVariant: (
    index: number,
    updates: {
      selectedSize?: string;
      selectedOption?: string;
      unitPrice?: number;
    },
  ) => Promise<void>;
  clearCart: () => Promise<void>;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isOrderDrawerOpen: boolean;
  setIsOrderDrawerOpen: (open: boolean) => void;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  isCartMutating: boolean;
  totalItems: number;
  totalAmount: number;
  toastMessage: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const {
    cart,
    wishlist: wishlistRecords,
    setCartState,
    setWishlistState,
    toastMessage,
    showToast,
  } = useStore();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [isCartMutating, setIsCartMutating] = useState(false);

  const wishlist = wishlistRecords.map((w) => w.productId);

  const findCartItem = (
    productId: string,
    selectedSize?: string,
    selectedOption?: string,
    itemId?: string,
  ) => {
    if (itemId) return cart.find((item) => item.id === itemId);
    return cart.find(
      (item) =>
        item.product.id === productId &&
        item.selectedSize === selectedSize &&
        item.selectedOption === selectedOption,
    );
  };

  const addToCart = async (
    product: Product,
    quantity = 1,
    options?: AddToCartOptions,
  ) => {
    const selectedSize = options?.selectedSize || product.sizes?.[0] || "৫২";
    const selectedOption = options?.selectedOption || "শুধু বোরকা";
    const selectedColor = options?.selectedColor;

    setIsCartMutating(true);
    try {
      const res = await axiosInstance.post("/store/v1/cart", {
        productId: product.id,
        quantity,
        selectedSize,
        selectedOption,
        ...(selectedColor ? { selectedColor } : {}),
      });
      if (Array.isArray(res.data?.data)) {
        setCartState(res.data.data);
      }
      showToast(`কার্টে যোগ হয়েছে: "${product.name.slice(0, 32)}..."`, "success");
    } catch (err) {
      showToast(extractApiErrorMessage(err, "কার্টে যোগ করা যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const removeFromCart = async (
    productId: string,
    selectedSize?: string,
    selectedOption?: string,
    itemId?: string,
  ) => {
    const target = findCartItem(productId, selectedSize, selectedOption, itemId);
    if (!target?.id) return;

    setIsCartMutating(true);
    try {
      const res = await axiosInstance.delete(`/store/v1/cart/${target.id}`);
      if (Array.isArray(res.data?.data)) {
        setCartState(res.data.data);
      }
    } catch (err) {
      showToast(extractApiErrorMessage(err, "আইটেম সরানো যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const updateQuantity = async (
    productId: string,
    quantity: number,
    selectedSize?: string,
    selectedOption?: string,
    itemId?: string,
  ) => {
    const target = findCartItem(productId, selectedSize, selectedOption, itemId);
    if (!target?.id) return;

    setIsCartMutating(true);
    try {
      const res = await axiosInstance.patch(`/store/v1/cart/${target.id}`, {
        quantity: Math.max(0, quantity),
      });
      if (Array.isArray(res.data?.data)) {
        setCartState(res.data.data);
      }
    } catch (err) {
      showToast(extractApiErrorMessage(err, "পরিমাণ আপডেট করা যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const updateCartItemVariant = async (
    index: number,
    updates: {
      selectedSize?: string;
      selectedOption?: string;
      unitPrice?: number;
    },
  ) => {
    const target = cart[index];
    if (!target?.id) return;

    setIsCartMutating(true);
    try {
      const res = await axiosInstance.patch(`/store/v1/cart/${target.id}`, {
        ...(updates.selectedSize !== undefined
          ? { selectedSize: updates.selectedSize }
          : {}),
        ...(updates.selectedOption !== undefined
          ? { selectedOption: updates.selectedOption }
          : {}),
      });
      if (Array.isArray(res.data?.data)) {
        setCartState(res.data.data);
      }
    } catch (err) {
      showToast(extractApiErrorMessage(err, "ভ্যারিয়েন্ট আপডেট করা যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const clearCart = async () => {
    setIsCartMutating(true);
    try {
      const res = await axiosInstance.delete("/store/v1/cart");
      if (Array.isArray(res.data?.data)) {
        setCartState(res.data.data);
      } else {
        setCartState([]);
      }
    } catch (err) {
      showToast(extractApiErrorMessage(err, "কার্ট খালি করা যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const toggleWishlist = async (productId: string) => {
    setIsCartMutating(true);
    try {
      const res = await axiosInstance.post("/store/v1/wishlist/toggle", {
        productId,
      });
      const result = res.data?.data;
      if (Array.isArray(result?.wishlist)) {
        setWishlistState(result.wishlist);
      }
      showToast(
        result?.wishlisted
          ? "পছন্দের তালিকায় সংরক্ষিত হয়েছে!"
          : "উইশলিস্ট থেকে সরানো হয়েছে",
        result?.wishlisted ? "success" : "info",
      );
    } catch (err) {
      showToast(extractApiErrorMessage(err, "উইশলিস্ট আপডেট করা যায়নি"), "error");
    } finally {
      setIsCartMutating(false);
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateCartItemVariant,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isOrderDrawerOpen,
        setIsOrderDrawerOpen,
        toggleWishlist,
        isWishlisted,
        isCartMutating,
        totalItems,
        totalAmount,
        toastMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
