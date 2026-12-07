# Database test evidence (A6–A8)

All results below are from the CampusStore Supabase development project, run on 7 Dec 2026. No database password, secret key or token appears in any of these files.

- [run-1.log](run-1.log): psql log of `schema.sql` + `seed.sql`

## A6: schema and constraints

| Check | Result |
|---|---|
| Tables `category` and `products` exist | yes |
| RLS enabled | `category t`, `products t` |
| Identity gives a new id | throwaway category got `id 7`, then deleted |
| Guest read before any policy existed | `GET /rest/v1/category` → `[]` (RLS on, no policy = no rows) |

Each controlled bad write was rejected:

```text
-- negative price
ERROR:  new row for relation "products" violates check constraint "products_price_check"
-- category that doesn't exist
ERROR:  insert or update on table "products" violates foreign key constraint "products_category_id_fkey"
DETAIL:  Key (category_id)=(999999) is not present in table "category".
-- missing name
ERROR:  null value in column "name" of relation "category" violates not-null constraint
-- duplicate category name
ERROR:  duplicate key value violates unique constraint "category_name_key"
DETAIL:  Key (name)=(Snacks) already exists.
-- delete a category that still has products (ON DELETE RESTRICT)
ERROR:  update or delete on table "category" violates foreign key constraint "products_category_id_fkey" on table "products"
DETAIL:  Key (id)=(2) is still referenced from table "products".
```

Failed inserts still use up an identity value, which is why later ids can skip numbers. That's normal for Postgres.

## A7: seed and queries

- **Batch seed** (`seed.sql`): 6 categories with generated ids 1–6, and 16 products.
- **Manual insert:** one product added by hand in Table Editor → products → Insert row: `17 | Highlighter Set | category 1 | 5 colours | 75.00`.
- **Total:** 6 categories and 17 products. Every product references a real category, because the foreign key makes anything else impossible.

Products per category (LEFT JOIN, so the empty category still shows):

| Category | Products |
|---|---:|
| Stationery | 5 |
| Snacks | 3 |
| Study Gear | 3 |
| Bottles | 3 |
| Room Essentials | 3 |
| Textbooks | 0 |

Stationery (5) and the 3-item categories give odd counts for the grid test. Textbooks is the valid empty category.

Other query results:
- **ILIKE:** `ILIKE '%BOTTLE%'` matched `Insulated Steel Bottle`, `Sports Sipper Bottle`.
- **Under ₹100, cheapest first:** Mineral Water 20, Baked Cheese Chips 30, Roasted Peanuts 40, Spiral Notebook 60, Highlighter Set 75, Gel Pen Pack 90 (6 rows).
- **JOIN:** returned all 17 products with their category name.
- **Targeted update:** `UPDATE ... WHERE name = 'Gel Pen Pack' AND category_id = <Stationery>` changed the placeholder image to a photo. `UPDATE 1`, and only row 4 changed.

