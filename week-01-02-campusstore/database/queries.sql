-- CampusStore SQL exercises (Assignment 7). Read-only except the last block,
-- which changes exactly one row.

-- 1a. All categories
SELECT id, name, image FROM public.category ORDER BY id;

-- 1b. All products
SELECT id, name, category_id, quantity, price FROM public.products ORDER BY id;

-- 2. Products in one category (resolved by name, not a guessed ID)
SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
ORDER BY id;

-- 3. Case-insensitive partial name search
SELECT id, name, price FROM public.products WHERE name ILIKE '%BOTTLE%';

-- 4a. Products under ₹100
SELECT id, name, price FROM public.products WHERE price < 100 ORDER BY price;

-- 4b. All products, cheapest first
SELECT id, name, price FROM public.products ORDER BY price ASC, name;

-- 5. Products with their category name
SELECT p.id, p.name, p.price, c.name AS category_name
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- 6. Products per category, including empty ones (LEFT JOIN keeps Textbooks)
SELECT c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 7. Targeted image update: one product, matched on its unique name+category.
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=300'
WHERE name = 'Gel Pen Pack'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
RETURNING id, name, image;

-- Verify only that row changed
SELECT id, name, image FROM public.products WHERE name = 'Gel Pen Pack';
