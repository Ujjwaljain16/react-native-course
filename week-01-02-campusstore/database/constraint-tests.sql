-- Controlled constraint tests for Assignment 6.
-- Run each block on its own in the SQL Editor. Every INSERT/DELETE below is
-- expected to FAIL; the error message is the evidence. Nothing is left behind.

-- 1. Generated ID works: insert a throwaway category, see its id, remove it.
INSERT INTO public.category (name, image)
VALUES ('Constraint Test', 'https://placehold.co/300x300/png?text=Test')
RETURNING id, name, created_at;

DELETE FROM public.category WHERE name = 'Constraint Test';

-- 2. Negative price -> violates check constraint "products_price_check"
INSERT INTO public.products (name, category_id, quantity, price, image)
SELECT 'Bad Price Pen', id, '1 pc', -10, 'https://placehold.co/300x300/png?text=Pen'
FROM public.category ORDER BY id LIMIT 1;

-- 3. Category that does not exist -> violates foreign key constraint
INSERT INTO public.products (name, category_id, quantity, price, image)
VALUES ('Orphan Pen', 999999, '1 pc', 10, 'https://placehold.co/300x300/png?text=Pen');

-- 4. Missing required field -> null value in column "name" violates not-null
INSERT INTO public.category (name, image)
VALUES (NULL, 'https://placehold.co/300x300/png?text=Test');

-- 5. Duplicate category name -> violates unique constraint "category_name_key"
--    (run after seed.sql)
INSERT INTO public.category (name, image)
VALUES ('Snacks', 'https://placehold.co/300x300/png?text=Test');

-- 6. Delete a category that still has products -> RESTRICT blocks it
--    (run after seed.sql)
DELETE FROM public.category WHERE name = 'Snacks';
