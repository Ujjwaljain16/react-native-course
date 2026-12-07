-- CampusStore seed data (Assignment 7).
-- Categories are safe to re-run (ON CONFLICT on the unique name).
-- Products are NOT: names are not unique, so run the product INSERT once on an
-- empty products table. Category IDs are resolved by name, never assumed.
--
-- One more product, "Highlighter Set" (Stationery), is added by hand in the
-- Table Editor instead of here, so it is not duplicated by this script.
--
-- Images marked TEMP are raster placeholders until a real photo is chosen.

INSERT INTO public.category (name, image)
VALUES
  ('Stationery',      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=300'),
  ('Snacks',          'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300'),
  ('Study Gear',      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=300'),
  ('Bottles',         'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300'),
  -- Deliberately left without products to exercise the empty-category state.
  ('Textbooks',       'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300')
ON CONFLICT (name) DO NOTHING;

SELECT id, name FROM public.category ORDER BY id;

INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT v.name, c.id, v.quantity, v.price, v.image
FROM (VALUES
  ('Stationery',      'Spiral Notebook A5 Ruled',     '160 pages',   60, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=300'),
  ('Stationery',      'Colour Pencils',               '12 pcs',     120, 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=300'),
  ('Stationery',      'Fountain Pen and Notepad Set', '1 set',      180, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=300'),
  ('Stationery',      'Gel Pen Pack',                 '10 pcs',      90, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Gel+Pens'),          -- TEMP
  ('Snacks',          'Chocolate Bar Combo',          '5 bars',     150, 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300'),
  ('Snacks',          'Baked Cheese Chips',           '60 g',        30, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=300'),
  ('Snacks',          'Roasted Peanuts',              '100 g',       40, 'https://placehold.co/300x300/F59E0B/1E293B/png?text=Peanuts'),           -- TEMP
  ('Study Gear',      'Wireless Mouse',               '1 pc',       499, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300'),
  ('Study Gear',      'Scientific Calculator',        '1 pc',       650, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Calculator'),        -- TEMP
  ('Study Gear',      'USB-C Charging Cable',         '1 m',        249, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=USB-C+Cable'),       -- TEMP
  ('Bottles',         'Insulated Steel Bottle',       '750 ml',     649, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300'),
  ('Bottles',         'Mineral Water',                '1 L',         20, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300'),
  ('Bottles',         'Sports Sipper Bottle',         '500 ml',     299, 'https://placehold.co/300x300/F59E0B/1E293B/png?text=Sipper'),            -- TEMP
  ('Room Essentials', 'Canvas Tote Bag',              '1 pc',       199, 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300'),
  ('Room Essentials', 'LED Desk Lamp',                '1 pc',       399, 'https://placehold.co/300x300/F59E0B/1E293B/png?text=Desk+Lamp'),         -- TEMP
  ('Room Essentials', 'Extension Board',              '4 sockets',  449, 'https://placehold.co/300x300/1E3A8A/FFFFFF/png?text=Extension+Board')    -- TEMP
) AS v(category_name, name, quantity, price, image)
JOIN public.category AS c ON c.name = v.category_name;

-- Expected after seed + the one manual insert: 6 categories, 17 products.
SELECT COUNT(*) AS categories FROM public.category;
SELECT COUNT(*) AS products FROM public.products;
