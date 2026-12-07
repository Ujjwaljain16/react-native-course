# Database test evidence (A6–A8)

All results below are from the CampusStore Supabase development project, run on 7 Dec 2026. No database password, secret key or token appears in any of these files.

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

