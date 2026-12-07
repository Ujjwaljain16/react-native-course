-- CampusStore Data API security (Assignment 8).
-- Three separate layers:
--   1. Exposure: Data API settings decide which schemas/tables have REST endpoints.
--   2. Grants:   which operations (SELECT/INSERT/...) a role may attempt at all.
--   3. RLS:      which rows a permitted operation can actually see.
-- The publishable key only maps a request to the anon role; these rules are
-- what actually stop a customer from changing prices.

-- Inspect first so policies are not created twice.
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Grants: read-only for client roles.
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- RLS stays on (set in schema.sql; repeated here so this file stands alone).
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Read policies only. No INSERT/UPDATE/DELETE policies for clients.
CREATE POLICY "Anyone can read categories"
ON public.category FOR SELECT TO anon, authenticated
USING (true);

-- Hidden products (is_available = false) disappear from the app without deleting them.
CREATE POLICY "Anyone can read available products"
ON public.products FOR SELECT TO anon, authenticated
USING (is_available = true);

-- Verify: RLS on both tables
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Verify: exactly one SELECT policy per table
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- Verify: read yes, write no, for both client roles
SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name);
