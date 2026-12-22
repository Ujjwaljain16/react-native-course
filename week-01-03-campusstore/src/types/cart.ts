import type { Product } from '@/types/product';

// One unique product row in the in-memory basket.
// `count` is the number of selected units, separate from `product.quantity`
// (the pack size string such as "500 ml" or "Pack of 5").
export type CartItem = {
  product: Product;
  count: number;
};
