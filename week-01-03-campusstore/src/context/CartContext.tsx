import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

// Pure state transition kept outside the component so it stays deterministic
// and easy to verify independently. Identity is always normalized `product.id`.
export function addCartItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) =>
      item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
    );
  }
  return [...items, { product, count: 1 }];
}

// Decrements the matching row, removes it when count hits 0, and leaves
// unknown IDs as a safe no-op returning the original array reference.
export function decrementCartItem(items: CartItem[], productId: string): CartItem[] {
  const existing = items.find((item) => item.product.id === productId);
  if (!existing) return items;
  if (existing.count <= 1) {
    return items.filter((item) => item.product.id !== productId);
  }
  return items.map((item) =>
    item.product.id === productId ? { ...item, count: item.count - 1 } : item,
  );
}

// Removes one unique product row by ID; unknown IDs leave the array untouched.
export function removeCartItem(items: CartItem[], productId: string): CartItem[] {
  const exists = items.some((item) => item.product.id === productId);
  if (!exists) return items;
  return items.filter((item) => item.product.id !== productId);
}

// Derived from cartItems so totals can never drift out of sync with rows.
export function calculateCartTotals(items: CartItem[]): {
  totalItems: number;
  totalAmount: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalItems: acc.totalItems + item.count,
      totalAmount: acc.totalAmount + item.product.price * item.count,
    }),
    { totalItems: 0, totalAmount: 0 },
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const { totalItems, totalAmount } = useMemo(
    () => calculateCartTotals(cartItems),
    [cartItems],
  );

  const addToCart = useCallback((product: Product) => {
    setCartItems((prev) => addCartItem(prev, product));
  }, []);

  const decrementQuantity = useCallback((productId: string) => {
    setCartItems((prev) => decrementCartItem(prev, productId));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => removeCartItem(prev, productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getProductCount = useCallback(
    (productId: string) => {
      const match = cartItems.find((item) => item.product.id === productId);
      return match ? match.count : 0;
    },
    [cartItems],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cartItems,
      totalItems,
      totalAmount,
      addToCart,
      decrementQuantity,
      removeFromCart,
      clearCart,
      getProductCount,
    }),
    [
      cartItems,
      totalItems,
      totalAmount,
      addToCart,
      decrementQuantity,
      removeFromCart,
      clearCart,
      getProductCount,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider wrapping the root Stack.');
  }
  return context;
}
