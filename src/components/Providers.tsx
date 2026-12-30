"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { StoreProvider } from "@/context/StoreContext";
import { CartProvider, useCart } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { Toast } from "@/components/ui/Toast";
import type { ServerPublicStoreData } from "@/lib/server-store-data";

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false },
);

const WishlistDrawer = dynamic(
  () =>
    import("@/components/cart/WishlistDrawer").then((m) => m.WishlistDrawer),
  { ssr: false },
);

const OrderDrawer = dynamic(
  () => import("@/components/cart/OrderDrawer").then((m) => m.OrderDrawer),
  { ssr: false },
);

function LazyStoreDrawers() {
  const { isCartOpen, isWishlistOpen, isOrderDrawerOpen } = useCart();

  return (
    <>
      {isCartOpen && <CartDrawer />}
      {isWishlistOpen && <WishlistDrawer />}
      {isOrderDrawerOpen && <OrderDrawer />}
    </>
  );
}

export function Providers({
  children,
  initialPublicStore = null,
}: {
  children: React.ReactNode;
  initialPublicStore?: ServerPublicStoreData | null;
}) {
  return (
    <Provider store={store}>
      <StoreProvider initialPublicStore={initialPublicStore}>
        <AuthProvider>
          <CartProvider>
            <Toast />
            <LazyStoreDrawers />
            {children}
          </CartProvider>
        </AuthProvider>
      </StoreProvider>
    </Provider>
  );
}
