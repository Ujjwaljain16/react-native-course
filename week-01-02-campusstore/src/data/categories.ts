import type { Category } from '@/types/category';

// Temporary until the category screen reads from Supabase too: ids match the
// generated ids of a fresh seed (database/seed.sql inserts in this order).

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=300',
  },
  {
    id: '2',
    name: 'Snacks',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300',
  },
  {
    id: '3',
    name: 'Study Gear',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=300',
  },
  {
    id: '4',
    name: 'Bottles',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300',
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300',
  },
  {
    id: '6',
    name: 'Textbooks',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300',
  },
];
