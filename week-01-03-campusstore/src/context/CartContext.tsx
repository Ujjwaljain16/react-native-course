import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((product: Product) => {
    setCartItems((prev) => addCartItem(prev, product));
  }, []);

  const getProductCount = useCallback(
    (productId: string) => {
      const match = cartItems.find((item) => item.product.id === productId);
      return match ? match.count : 0;
    },
    [cartItems],
  );

  const value = useMemo<CartContextValue>(
    () => ({ cartItems, addToCart, getProductCount }),
    [cartItems, addToCart, getProductCount],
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
