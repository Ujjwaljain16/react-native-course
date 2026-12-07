# Database test evidence (A6–A8)

All results below are from the CampusStore Supabase development project, run on 7 Dec 2026.
- **psql logs:** [run-1.log](run-1.log) (schema + seed) and [run-2.log](run-2.log) (constraint tests, queries, permissions). These are the full psql session logs, which record query results but not errors, so the rejected statements are quoted below from the terminal.
- **Data API transcript:** [api-tests.txt](api-tests.txt), with the publishable key redacted.

No database password, secret key or token appears in any of these files.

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

## A8: grants, policies and Data API

The privilege check after `permissions.sql`:

```text
   role_name   |   table_name    | can_read | can_insert | can_update | can_delete
 anon          | public.category | t        | f          | f          | f
 anon          | public.products | t        | f          | f          | f
 authenticated | public.category | t        | f          | f          | f
 authenticated | public.products | t        | f          | f          | f
```

The policies (one SELECT policy per table, no write policies):

```text
 category | Anyone can read categories         | {anon,authenticated} | SELECT | true
 products | Anyone can read available products | {anon,authenticated} | SELECT | (is_available = true)
```

Data API calls with the publishable key (full transcript in [api-tests.txt](api-tests.txt)):

| Request | Result |
|---|---|
| GET all categories | 200, 6 rows |
| GET all products | 200, 17 rows |
| GET products `category_id=eq.1` | 200, 5 rows |
| GET products `price=lt.100&order=price.asc` | 200, 6 rows, ascending |
| PATCH product 17 `{"price": 75}` (no-op) | **401** `42501 permission denied for table products` |
| POST a new product | **401** `42501 permission denied for table products` |
| GET product 17 afterwards | price still 75.00 |
| Product 17 set `is_available = false` (SQL Editor) | guest GET of Stationery returns 4 rows, without Highlighter Set |
| Product 17 restored to `true` | guest GET returns all 5 again |

### Exposure, grants and policies are different layers
- **Exposure** (Data API settings): decides whether `category` and `products` have REST endpoints at all. Both are exposed from the `public` schema.
- **Grants** (`GRANT SELECT`): decide which operations a role may attempt. `anon` and `authenticated` only have SELECT, so the PATCH and POST fail before any row is looked at. That's the 401 / 42501.
- **RLS policies:** decide which rows a permitted SELECT can see. Categories: all rows. Products: only `is_available = true`, which is why the hidden product vanished from the guest read.

### Which keys go where
- The **publishable key** only tells Supabase "this is a guest (anon) request". It can ship inside the app because grants and RLS limit what anon can do.
- The **secret / service-role key** bypasses RLS, and the **database password** gives full SQL access. Either one in the app bundle would let anyone change prices, so neither belongs in a client.
- A query that works in the SQL Editor doesn't prove guests can read, because the SQL Editor runs as a privileged role. That's why these checks use the publishable key from outside.
