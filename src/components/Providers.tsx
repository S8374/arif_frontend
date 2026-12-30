"use client";

import React from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { StoreProvider } from "@/context/StoreContext";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { Toast } from "@/components/ui/Toast";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WishlistDrawer } from "@/components/cart/WishlistDrawer";
import { OrderDrawer } from "@/components/cart/OrderDrawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <StoreProvider>
        <AuthProvider>
          <CartProvider>
            <Toast />
            <CartDrawer />
            <WishlistDrawer />
            <OrderDrawer />
            {children}
          </CartProvider>
        </AuthProvider>
      </StoreProvider>
    </Provider>
  );
}
