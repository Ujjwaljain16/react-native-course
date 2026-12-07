// Mirrors public.products. ids are stored as strings and price as a number
// (Supabase returns numeric columns as strings or numbers depending on type).
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
