export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const products: Product[] = [
  // Stationery
  {
    id: 'p1',
    categoryId: '1',
    name: 'Spiral Notebook A5 Ruled',
    price: 60,
    quantity: '160 pages',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=300',
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'Colour Pencils',
    price: 120,
    quantity: '12 pcs',
    image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300',
  },
  {
    id: 'p3',
    categoryId: '1',
    name: 'Fountain Pen and Notepad Set',
    price: 180,
    quantity: '1 set',
    image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=300',
  },

  // Snacks
  {
    id: 'p4',
    categoryId: '2',
    name: 'Chocolate Bar Combo',
    price: 150,
    quantity: '5 bars',
    image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300',
  },
  {
    id: 'p5',
    categoryId: '2',
    name: 'Baked Cheese Chips',
    price: 30,
    quantity: '60 g',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300',
  },

  // Study gear
  {
    id: 'p6',
    categoryId: '3',
    name: 'Wireless Mouse',
    price: 499,
    quantity: '1 pc',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300',
  },
  {
    id: 'p7',
    categoryId: '3',
    name: 'Scientific Calculator',
    price: 650,
    quantity: '1 pc',
    image: 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Calculator',
  },

  // Bottles
  {
    id: 'p8',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 649,
    quantity: '750 ml',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300',
  },
  {
    id: 'p9',
    categoryId: '4',
    name: 'Mineral Water',
    price: 20,
    quantity: '1 L',
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300',
  },

  // Room essentials
  {
    id: 'p10',
    categoryId: '5',
    name: 'Canvas Tote Bag',
    price: 199,
    quantity: '1 pc',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300',
  },
  {
    id: 'p11',
    categoryId: '5',
    name: 'LED Desk Lamp',
    price: 399,
    quantity: '1 pc',
    image: 'https://placehold.co/300x300/F59E0B/1E293B/png?text=Desk+Lamp',
  },
];
