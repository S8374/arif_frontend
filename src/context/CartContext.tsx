"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { axiosInstance, extractApiErrorMessage } from "@/lib/axios";
import { CartItem, Product, WishlistRecord } from "@/types/ecommerce";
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
  waitForCartSync: () => Promise<void>;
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

function isMatchingCartItem(
  item: CartItem,
  productId: string,
  selectedSize?: string,
  selectedOption?: string,
  selectedColor?: string | null,
  itemId?: string,
): boolean {
  if (itemId && item.id && item.id === itemId) return true;
  if (item.product.id !== productId) return false;
  if (
    selectedSize !== undefined &&
    (item.selectedSize ?? "") !== (selectedSize ?? "")
  ) {
    return false;
  }
  if (
    selectedOption !== undefined &&
    (item.selectedOption ?? "") !== (selectedOption ?? "")
  ) {
    return false;
  }
  if (
    selectedColor !== undefined &&
    (item.selectedColor ?? "") !== (selectedColor ?? "")
  ) {
    return false;
  }
  return true;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const {
    cart,
    wishlist: wishlistRecords,
    products,
    setCartState,
    setWishlistState,
    toastMessage,
    showToast,
  } = useStore();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false);
  const [isCartMutating, setIsCartMutating] = useState(false);

  const cartRef = useRef<CartItem[]>(cart);
  const serverCartRef = useRef<CartItem[]>(cart);
  const cartQueueRef = useRef<Promise<void>>(Promise.resolve());
  const cartPendingCountRef = useRef(0);

  const wishlistRef = useRef<WishlistRecord[]>(wishlistRecords);
  const serverWishlistRef = useRef<WishlistRecord[]>(wishlistRecords);
  const wishlistQueueRef = useRef<Promise<void>>(Promise.resolve());
  const wishlistPendingCountRef = useRef(0);

  useEffect(() => {
    cartRef.current = cart;
    if (cartPendingCountRef.current === 0) {
      serverCartRef.current = cart;
    }
  }, [cart]);

  useEffect(() => {
    wishlistRef.current = wishlistRecords;
    if (wishlistPendingCountRef.current === 0) {
      serverWishlistRef.current = wishlistRecords;
    }
  }, [wishlistRecords]);

  const enqueueCartSync = useCallback(
    (
      task: () => Promise<CartItem[] | null>,
      fallbackError: string,
    ): void => {
      cartPendingCountRef.current += 1;
      setIsCartMutating(true);

      const nextPromise = cartQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          let lastErr: unknown = null;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const serverCart = await task();
              if (Array.isArray(serverCart)) {
                serverCartRef.current = serverCart;
              }
              lastErr = null;
              break;
            } catch (err) {
              lastErr = err;
            }
          }

          cartPendingCountRef.current = Math.max(
            0,
            cartPendingCountRef.current - 1,
          );

          if (cartPendingCountRef.current === 0) {
            setIsCartMutating(false);
            if (lastErr) {
              setCartState(serverCartRef.current);
              showToast(extractApiErrorMessage(lastErr, fallbackError), "error");
            } else {
              setCartState(serverCartRef.current);
            }
          }
        });

      cartQueueRef.current = nextPromise;
    },
    [setCartState, showToast],
  );

  const waitForCartSync = useCallback(async () => {
    await cartQueueRef.current.catch(() => undefined);
  }, []);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, options?: AddToCartOptions) => {
      const selectedSize = options?.selectedSize || product.sizes?.[0] || "৫২";
      const selectedOption = options?.selectedOption || "শুধু বোরকা";
      const selectedColor = options?.selectedColor;
      const unitPrice = options?.unitPrice ?? product.price;
      const safeQty = Math.max(1, quantity);

      // 0ms immediate optimistic cart update
      setCartState((prev) => {
        const idx = prev.findIndex((item) =>
          isMatchingCartItem(
            item,
            product.id,
            selectedSize,
            selectedOption,
            selectedColor,
          ),
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx
              ? { ...item, quantity: item.quantity + safeQty, unitPrice }
              : item,
          );
        }
        return [
          {
            id: `opt-${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            product,
            quantity: safeQty,
            selectedSize,
            selectedOption,
            ...(selectedColor ? { selectedColor } : {}),
            unitPrice,
          },
          ...prev,
        ];
      });

      const shortName =
        product.name.length > 32
          ? `${product.name.slice(0, 32)}...`
          : product.name;
      showToast(`কার্টে যোগ হয়েছে: "${shortName}"`, "success");

      enqueueCartSync(async () => {
        const res = await axiosInstance.post("/store/v1/cart", {
          productId: product.id,
          quantity: safeQty,
          selectedSize,
          selectedOption,
          ...(selectedColor ? { selectedColor } : {}),
        });
        return Array.isArray(res.data?.data) ? res.data.data : null;
      }, "কার্টে যোগ করা যায়নি");
    },
    [enqueueCartSync, setCartState, showToast],
  );

  const removeFromCart = useCallback(
    async (
      productId: string,
      selectedSize?: string,
      selectedOption?: string,
      itemId?: string,
    ) => {
      // 0ms immediate optimistic removal
      setCartState((prev) =>
        prev.filter(
          (item) =>
            !isMatchingCartItem(
              item,
              productId,
              selectedSize,
              selectedOption,
              undefined,
              itemId,
            ),
        ),
      );

      enqueueCartSync(async () => {
        const realItem = serverCartRef.current.find((item) =>
          isMatchingCartItem(
            item,
            productId,
            selectedSize,
            selectedOption,
            undefined,
            itemId,
          ),
        );
        if (!realItem?.id || realItem.id.startsWith("opt-")) {
          return serverCartRef.current;
        }
        const res = await axiosInstance.delete(`/store/v1/cart/${realItem.id}`);
        return Array.isArray(res.data?.data) ? res.data.data : null;
      }, "আইটেম সরানো যায়নি");
    },
    [enqueueCartSync, setCartState],
  );

  const updateQuantity = useCallback(
    async (
      productId: string,
      quantity: number,
      selectedSize?: string,
      selectedOption?: string,
      itemId?: string,
    ) => {
      const nextQty = Math.max(0, quantity);

      // 0ms immediate optimistic quantity update
      setCartState((prev) =>
        nextQty === 0
          ? prev.filter(
              (item) =>
                !isMatchingCartItem(
                  item,
                  productId,
                  selectedSize,
                  selectedOption,
                  undefined,
                  itemId,
                ),
            )
          : prev.map((item) =>
              isMatchingCartItem(
                item,
                productId,
                selectedSize,
                selectedOption,
                undefined,
                itemId,
              )
                ? { ...item, quantity: nextQty }
                : item,
            ),
      );

      enqueueCartSync(async () => {
        const realItem = serverCartRef.current.find((item) =>
          isMatchingCartItem(
            item,
            productId,
            selectedSize,
            selectedOption,
            undefined,
            itemId,
          ),
        );
        if (!realItem?.id || realItem.id.startsWith("opt-")) {
          if (nextQty <= 0) return serverCartRef.current;
          const res = await axiosInstance.post("/store/v1/cart", {
            productId,
            quantity: nextQty,
            selectedSize: selectedSize || "৫২",
            selectedOption: selectedOption || "শুধু বোরকা",
          });
          return Array.isArray(res.data?.data) ? res.data.data : null;
        }
        const res =
          nextQty === 0
            ? await axiosInstance.delete(`/store/v1/cart/${realItem.id}`)
            : await axiosInstance.patch(`/store/v1/cart/${realItem.id}`, {
                quantity: nextQty,
              });
        return Array.isArray(res.data?.data) ? res.data.data : null;
      }, "পরিমাণ আপডেট করা যায়নি");
    },
    [enqueueCartSync, setCartState],
  );

  const updateCartItemVariant = useCallback(
    async (
      index: number,
      updates: {
        selectedSize?: string;
        selectedOption?: string;
        unitPrice?: number;
      },
    ) => {
      const target = cartRef.current[index];
      if (!target) return;

      const matchProductId = target.product.id;
      const matchSize = target.selectedSize;
      const matchOption = target.selectedOption;
      const matchColor = target.selectedColor;
      const matchItemId = target.id;

      // 0ms immediate optimistic variant change
      setCartState((prev) =>
        prev.map((item, i) => {
          const isMatch =
            i === index ||
            isMatchingCartItem(
              item,
              matchProductId,
              matchSize,
              matchOption,
              matchColor,
              matchItemId,
            );
          if (!isMatch) return item;
          return {
            ...item,
            ...(updates.selectedSize !== undefined
              ? { selectedSize: updates.selectedSize }
              : {}),
            ...(updates.selectedOption !== undefined
              ? { selectedOption: updates.selectedOption }
              : {}),
            ...(updates.unitPrice !== undefined
              ? { unitPrice: updates.unitPrice }
              : {}),
          };
        }),
      );

      enqueueCartSync(async () => {
        const realItem = serverCartRef.current.find((item) =>
          isMatchingCartItem(
            item,
            matchProductId,
            matchSize,
            matchOption,
            matchColor,
            matchItemId,
          ),
        );
        if (!realItem?.id || realItem.id.startsWith("opt-")) {
          return serverCartRef.current;
        }
        const res = await axiosInstance.patch(`/store/v1/cart/${realItem.id}`, {
          ...(updates.selectedSize !== undefined
            ? { selectedSize: updates.selectedSize }
            : {}),
          ...(updates.selectedOption !== undefined
            ? { selectedOption: updates.selectedOption }
            : {}),
        });
        return Array.isArray(res.data?.data) ? res.data.data : null;
      }, "ভ্যারিয়েন্ট আপডেট করা যায়নি");
    },
    [enqueueCartSync, setCartState],
  );

  const clearCart = useCallback(async () => {
    setCartState([]);
    enqueueCartSync(async () => {
      const res = await axiosInstance.delete("/store/v1/cart");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    }, "কার্ট খালি করা যায়নি");
  }, [enqueueCartSync, setCartState]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const currentlyIn = wishlistRef.current.some(
        (w) => w.productId === productId,
      );
      const nextWishlisted = !currentlyIn;
      const productObj = products.find((p) => p.id === productId);

      // 0ms immediate optimistic wishlist state + toast
      setWishlistState((prev) => {
        if (nextWishlisted) {
          if (prev.some((w) => w.productId === productId)) return prev;
          if (!productObj) return prev;
          return [
            {
              id: `opt-wl-${productId}-${Date.now()}`,
              productId,
              product: productObj,
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ];
        }
        return prev.filter((w) => w.productId !== productId);
      });

      showToast(
        nextWishlisted
          ? "পছন্দের তালিকায় সংরক্ষিত হয়েছে!"
          : "উইশলিস্ট থেকে সরানো হয়েছে",
        nextWishlisted ? "success" : "info",
      );

      wishlistPendingCountRef.current += 1;
      const nextWlPromise = wishlistQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          let lastErr: unknown = null;
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await axiosInstance.post("/store/v1/wishlist/toggle", {
                productId,
              });
              const result = res.data?.data;
              if (Array.isArray(result?.wishlist)) {
                serverWishlistRef.current = result.wishlist;
              }
              lastErr = null;
              break;
            } catch (err) {
              lastErr = err;
            }
          }

          wishlistPendingCountRef.current = Math.max(
            0,
            wishlistPendingCountRef.current - 1,
          );

          if (wishlistPendingCountRef.current === 0) {
            if (lastErr) {
              setWishlistState(serverWishlistRef.current);
              showToast(
                extractApiErrorMessage(lastErr, "উইশলিস্ট আপডেট করা যায়নি"),
                "error",
              );
            } else {
              setWishlistState(serverWishlistRef.current);
            }
          }
        });

      wishlistQueueRef.current = nextWlPromise;
    },
    [products, setWishlistState, showToast],
  );

  const wishlist = wishlistRecords.map((w) => w.productId);
  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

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
        waitForCartSync,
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
