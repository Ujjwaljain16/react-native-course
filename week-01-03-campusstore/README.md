# CampusStore

A campus-essentials mobile app built with Expo (SDK 58), React Native and TypeScript. Students can browse a live Supabase-backed stationery, snacks, study gear, bottles, room essentials and textbooks catalogue, manage an in-memory shopping basket, and sign up/in to view a protected profile. No checkout, payments or order database are included.

## Run it

```bash
npm install
cp .env.example .env     # then fill in your own project URL + publishable key
npx expo start -c
```

Press `a` for the Android emulator, or scan the QR code with Expo Go.

`.env` needs two values from Supabase → Project Settings → API keys:

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

- **Publishable key only.** Never put the `sb_secret_` / service-role key or the database password in the app.
- **`.env` is gitignored.** Expo inlines `EXPO_PUBLIC_*` values when it bundles, so restart with `-c` after changing them.
- **If `.env` is missing,** the screens show a "Supabase is not configured" message instead of crashing.

To set up a fresh database, run `database/schema.sql`, `database/seed.sql` and `database/permissions.sql` in the Supabase SQL Editor, in that order.

## Architecture

```text
Expo app (Expo Go)                         Supabase project
┌─────────────────────────────┐   HTTPS    ┌──────────────────────────────┐
│ Home     ── category list   │ ─────────▶ │ Data API (PostgREST)         │
│ Category ── category + its  │  publish-  │   grants: SELECT only        │
│             products        │  able key  │   RLS: read policies         │
│ Explore  ── row counts      │ ◀───────── │ PostgreSQL: category,        │
│ utils/supabase.ts (client)  │    JSON    │             products         │
└─────────────────────────────┘            └──────────────────────────────┘
```

Every category and product now comes from Supabase. There are no local catalogue arrays left in the app.

## Navigation flow

```text
Root Stack (src/app/_layout.tsx) ── wrapped once in CartProvider + AppState token refresh
├── (tabs)  ── native tab bar, no stack header
│   ├── Home     /          search preview + live category grid + account icon (/profile) + FloatingCartBar
│   └── Explore  /explore   live category/product counts
├── category/[id]  /category/:id   live category + products + ProductCard stepper + FloatingCartBar
│     ├── loading                 → spinner
│     ├── request failed          → "Couldn't load this category" + the error
│     ├── id not numeric / no row → red "Category not found" screen
│     ├── category, no products   → "Nothing here yet" (ListEmptyComponent)
│     └── category with products  → 2-column FlatList of ProductCards
├── cart     /cart          FlatList of CartItemRow + derived totals + Clear Cart confirm + empty state
├── signup   /signup        controlled Sign Up / Sign In form + validation + Supabase Auth
└── profile  /profile       protected route (getSession -> getUser on mount & focus) + local signOut + clearCart
```

Tapping a category card calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })`, where `id` is the database id as a string (e.g. `"1"`).

The category screen runs two independent queries together with `Promise.all`:

```ts
supabase.from('category').select('id,name,image').eq('id', id).maybeSingle()
supabase.from('products').select('id,name,image,category_id,quantity,price').eq('category_id', id)
```

- **Server-side filtering:** `eq` filters on the server, unlike the local `find`/`filter` of A3–A5.
- **Not found:** `maybeSingle` returns `null` for an unknown id instead of an error.
- **Route changes:** the effect re-runs when `id` changes, and each result is tagged with the id it was loaded for, so a late response for a previous category is never shown.

## Folder tree

```text
database/
  schema.sql  seed.sql  queries.sql  permissions.sql  constraint-tests.sql
  RESULTS.md  run-1.log  run-2.log  api-tests.txt      test evidence
postman/
  CampusStore.postman_collection.json
utils/
  supabase.ts            Supabase client (AsyncStorage on native, null when .env is missing)
src/
  app/
    _layout.tsx          root Stack wrapped in CartProvider + AppState token refresh
    (tabs)/
      _layout.tsx        native tabs (AppTabs)
      index.tsx          Home
      explore.tsx        Explore
    category/
      [id].tsx           one dynamic screen for every category
    cart.tsx             interactive basket screen (A14)
    signup.tsx           combined Sign Up / Sign In form (A16–A17)
    profile.tsx          protected profile + logout (A18–A19)
  components/
    CategoryCard.tsx
    ProductCard.tsx      ADD button ↔ quantity stepper (A12)
    FloatingCartBar.tsx  derived total bar linking to /cart (A13)
    CartItemRow.tsx      cart row with stepper, line total & remove (A14)
  context/
    CartContext.tsx      shared in-memory cart state & pure helpers (A11–A14)
  types/
    category.ts
    product.ts
    cart.ts              CartItem type (A11)
  utils/
    authValidation.ts    pure form validation helpers (A16)
.env.example
```

## TypeScript models

```ts
// src/types/category.ts
type Category = {
  id: string;          // bigint id from the database, stored as a string for routing
  name: string;
  image: string;
};

// src/types/product.ts
type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // refers to Category.id (was categoryId before A10)
  quantity: string;    // pack size, e.g. "750 ml"
  price: number;       // converted with Number(); the ₹ sign is added in the UI
};

type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps = { product: Product; onAdd: (product: Product) => void };
```

Live data: 6 categories and 17 products. Stationery has 5, Snacks, Study Gear, Bottles and Room Essentials have 3 each, and Textbooks deliberately has none, to show the empty state.

## Backend (Supabase / PostgreSQL)

From Week 3 the catalogue moves to a Supabase project, so the campus shop can edit it without shipping a new app. The SQL lives in [`database/`](database). Test evidence is in [`database/RESULTS.md`](database/RESULTS.md).

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCTS : contains
    CATEGORY {
        bigint id PK "generated identity"
        text name "unique, not null"
        text image "not null"
        timestamptz created_at "default now()"
    }
    PRODUCTS {
        bigint id PK "generated identity"
        bigint category_id FK "not null -> category.id"
        text name "not null"
        text quantity "pack size, not stock"
        numeric price "not null, >= 0"
        text image "not null"
        int stock "default 0, >= 0"
        bool is_available "default true"
        timestamptz created_at "default now()"
    }
```

**One-to-many:** one category has many products, and each product belongs to exactly one category through `products.category_id`.
- The foreign key rejects a product whose category doesn't exist.
- `ON DELETE RESTRICT` refuses to delete a category that still has products, so a product can never be orphaned.
- `ON UPDATE CASCADE` keeps the link if a category id ever changes.

`price` is `numeric(10,2)` with `CHECK (price >= 0)`, so a negative or text price can't be stored. RLS is enabled on both tables.

| File | What it does |
|---|---|
| `database/schema.sql` | Creates both tables, constraints and RLS (run once on a fresh project) |
| `database/constraint-tests.sql` | Bad writes that must fail: negative price, missing category, null name, duplicate name, deleting a used category |
| `database/seed.sql` | 6 campus categories + 16 products; category ids looked up by name, never assumed |
| `database/queries.sql` | SQL exercises: filter, ILIKE search, price filter/sort, JOIN, LEFT JOIN count, one targeted UPDATE |
| `database/permissions.sql` | Read-only grants for `anon`/`authenticated`, SELECT policies, and checks of the resulting privileges |
| `postman/CampusStore.postman_collection.json` | Data API requests using `{{SUPABASE_URL}}` / `{{SUPABASE_PUBLISHABLE_KEY}}` variables (no real values) |

### Security model

The catalogue is publicly readable and nobody can change it from the app.
- **Exposure:** the Data API serves the `public` schema, and both tables are exposed.
- **Grants:** `anon` and `authenticated` have `SELECT` only on `category` and `products`. INSERT, UPDATE and DELETE were revoked, so a guest PATCH fails with `401 / 42501 permission denied`.
- **RLS:** all categories are readable. Products are readable only when `is_available = true`, so the shop can hide an item without deleting it.
- **Keys:** the app ships only the **publishable** key, which maps requests to `anon`. The secret/service-role key and the database password bypass these rules and are never in the app or the repo.

## Test scenarios (A1–A5, local data)

| # | Steps | Expected |
|---|---|---|
| 1 | Open the app | Home shows the header (name, tagline, location, badge), the search box and the category grid |
| 2 | Type "  pens " in search | ✕ clear button appears; preview reads "Searching for: pens" |
| 3 | Type only spaces | ✕ appears, no preview (the text is trimmed) |
| 4 | Tap ✕ | Search box empties; ✕ and preview disappear |
| 5 | Tap each category | Opens `/category/<id>`; header title is the category name |
| 6 | Open Stationery | 3 products in 2 columns; the 3rd card stays half-width |
| 7 | Tap ADD on any product | Alert names that exact product: "… cart is coming soon!" |
| 8 | Open Textbooks | Header shows "0 items" and the "Nothing here yet" message |
| 9 | Open `/category/999` (e.g. `exp://127.0.0.1:8081/--/category/999`) | Red "Category not found" screen, no crash |
| 10 | Press Back from any category | Returns to Home; the search text is still there |
| 11 | Switch Home ↔ Explore tabs | Tabs work; no duplicate header |

All 11 scenarios were run on an Android emulator (Pixel 8, Android 15) in Expo Go on 29 Nov 2026, and all passed.

### Week 3 test scenarios (live Supabase data)

| # | Steps | Expected |
|---|---|---|
| W1 | Open the app | Spinner, then the 6 categories from Supabase |
| W2 | Rename a category in Table Editor, reopen the app | Home shows the new name with no code change; then rename it back |
| W3 | Start without `.env` | Home and category screens show "Supabase is not configured", no crash |
| W4 | Turn on airplane mode, reopen | Home shows a request error, not an empty grid |
| W5 | Open Stationery (5 products) | 5 cards in 2 columns; the 5th stays half-width; header says "5 items" |
| W6 | Open Snacks, Back, open Study Gear | Each shows only its own products, never the previous category's |
| W7 | Open Textbooks | "0 items" and "Nothing here yet" |
| W8 | Open `/category/999` and `/category/abc` | "Category not found", no crash |
| W9 | Change a product price in Table Editor, reopen its category | New price shown |
| W10 | Insert a new product, reopen its category | It appears; the count goes up |
| W11 | Tap ADD | Alert names that product; nothing is written to the database |
| W12 | Search preview, ✕, tabs, Back | All still work as in A5 |

All 12 were run on 7 Dec 2026 on an Android emulator (Pixel 8, Android 15) in Expo Go, against the live Supabase project. All passed.
- **W2, W9, W10:** the rename, price change and test product were made in the SQL Editor, checked in the app, then undone, so the catalogue is back to 6 categories and 17 products.
- **W3:** Metro was started with `.env` temporarily renamed.
- **W4:** used emulator airplane mode. Home showed "Couldn't load categories" and the category screen "Couldn't load this category", each with the `UnknownHostException` message.

## Screenshots

Each pair was taken with that assignment's tag checked out, so it shows the app exactly as submitted.

| Assignment 1 | | Assignment 2 | |
|---|---|---|---|
| <img src="docs/screenshots/a1-home.png" width="180"> | <img src="docs/screenshots/a1-search-typed.png" width="180"> | <img src="docs/screenshots/a2-search-preview.png" width="180"> | <img src="docs/screenshots/a2-category-alert.png" width="180"> |
| Static home | Uncontrolled search | Controlled search + preview | Category tap alert |

| Assignment 3 | | Assignment 4 | |
|---|---|---|---|
| <img src="docs/screenshots/a3-category.png" width="180"> | <img src="docs/screenshots/a3-not-found.png" width="180"> | <img src="docs/screenshots/a4-products.png" width="180"> | <img src="docs/screenshots/a4-add-alert.png" width="180"> |
| `/category/stationery` | `/category/999` | Filtered products | ADD alert |

| Assignment 5 | | | Explore tab |
|---|---|---|---|
| <img src="docs/screenshots/a5-flatlist.png" width="180"> | <img src="docs/screenshots/a5-empty.png" width="180"> | <img src="docs/screenshots/a5-not-found.png" width="180"> | <img src="docs/screenshots/explore-tab.png" width="180"> |
| 2-column FlatList | Empty category | Unknown ID | Campus info |

Week 3 screenshots were taken on the live Supabase build (the final code; Home didn't change between A9 and A10).

| Assignment 9 | | | |
|---|---|---|---|
| <img src="docs/screenshots/a9-home-live.png" width="180"> | <img src="docs/screenshots/a9-home-renamed.png" width="180"> | <img src="docs/screenshots/a9-network-error.png" width="180"> | <img src="docs/screenshots/a9-not-configured.png" width="180"> |
| Categories from Supabase | Renamed in the DB → "Water Bottles", no code change | Request error (airplane mode) | No `.env` |

| Assignment 10 | | | |
|---|---|---|---|
| <img src="docs/screenshots/a10-odd-grid.png" width="180"> | <img src="docs/screenshots/a10-live-update.png" width="180"> | <img src="docs/screenshots/a10-empty.png" width="180"> | <img src="docs/screenshots/a10-not-found.png" width="180"> |
| 5 Stationery items, last card half-width | New product + new price from the DB | Valid empty category | `/category/999` |
| <img src="docs/screenshots/a10-add-alert.png" width="180"> | <img src="docs/screenshots/a10-snacks.png" width="180"> | <img src="docs/screenshots/a10-network-error.png" width="180"> | <img src="docs/screenshots/a10-explore-live.png" width="180"> |
| ADD placeholder alert | Snacks (3, odd) | Request error | Live counts |

A11–A16 screenshots, taken on the Pixel 8 emulator on 29 Dec 2026:

| Stepper | Rapid taps | Cart bar | Cart |
|---|---|---|---|
| <img src="docs/screenshots/a12-stepper.png" width="180"> | <img src="docs/screenshots/a12-rapid.png" width="180"> | <img src="docs/screenshots/a13-floating-bar.png" width="180"> | <img src="docs/screenshots/a14-cart.png" width="180"> |

| Two rows | Clear confirm | Empty cart | Offline |
|---|---|---|---|
| <img src="docs/screenshots/a14-cart-two-rows.png" width="180"> | <img src="docs/screenshots/a14-clear-confirm.png" width="180"> | <img src="docs/screenshots/a14-empty-cart.png" width="180"> | <img src="docs/screenshots/a15-offline.png" width="180"> |

| Bad email | Short password | Mismatch | Sign in mode |
|---|---|---|---|
| <img src="docs/screenshots/a16-bad-email.png" width="180"> | <img src="docs/screenshots/a16-short-password.png" width="180"> | <img src="docs/screenshots/a16-mismatch.png" width="180"> | <img src="docs/screenshots/a16-signin-mode.png" width="180"> |

| Keyboard open | Guest redirect |
|---|---|
| <img src="docs/screenshots/a16-keyboard.png" width="180"> | <img src="docs/screenshots/a18-guest-redirect.png" width="180"> |

A17–A19 signed-in screenshots (test accounts):

| Wrong password | Offline signup | Profile | Offline retry |
|---|---|---|---|
| <img src="docs/screenshots/a17-wrong-password.png" width="180"> | <img src="docs/screenshots/a17-offline-signup.png" width="180"> | <img src="docs/screenshots/a17-signed-in.png" width="180"> | <img src="docs/screenshots/a18-offline-retry.png" width="180"> |

| Second account | After logout | Deep link as guest |
|---|---|---|
| <img src="docs/screenshots/a19-second-account.png" width="180"> | <img src="docs/screenshots/a19-after-logout.png" width="180"> | <img src="docs/screenshots/a19-deeplink-guest.png" width="180"> |

### A6–A8 database evidence

Captured on 29 Dec 2026. The requests are the Postman collection in `postman/`, run with Newman (the Postman CLI), with the publishable key hidden. The "API disabled" badge on the policies page appears next to the dashboard's note about custom Data API permissions; the read requests below return 200.

**Schema**

<img src="docs/screenshots/a6-schema.png" width="720">

**Table Editor, including the manually added Highlighter Set**

<img src="docs/screenshots/a7-table-editor.png" width="720">

**LEFT JOIN with COUNT**

<img src="docs/screenshots/a7-sql-join.png" width="720">

**Read policies**

<img src="docs/screenshots/a8-policies.png" width="720">

**Client roles can only select**

<img src="docs/screenshots/a8-grants.png" width="720">

**GET categories**

<img src="docs/screenshots/a8-newman-categories.png" width="720">

**GET products**

<img src="docs/screenshots/a8-newman-products.png" width="720">

**Filter by category**

<img src="docs/screenshots/a8-newman-by-category.png" width="720">

**Under 100, cheapest first**

<img src="docs/screenshots/a8-newman-under-100.png" width="720">

**Price update refused**

<img src="docs/screenshots/a8-newman-patch-denied.png" width="720">

## Demos

Recorded on the Pixel 8 emulator. A6–A8 are database work, shown in the screenshots instead.

| Assignment | Video | Length |
|---|---|---|
| 1 | [assignment-1-demo.mp4](demos/assignment-1-demo.mp4) | 0:37 |
| 2 | [assignment-2-demo.mp4](demos/assignment-2-demo.mp4) | 0:42 |
| 3 | [assignment-3-demo.mp4](demos/assignment-3-demo.mp4) | 0:39 |
| 4 | [assignment-4-demo.mp4](demos/assignment-4-demo.mp4) | 0:43 |
| 5 | [assignment-5-demo.mp4](demos/assignment-5-demo.mp4) | 0:45 |
| 9 | [assignment-9-demo.mp4](demos/assignment-9-demo.mp4) | 0:52 |
| 10 | [assignment-10-demo.mp4](demos/assignment-10-demo.mp4) | 0:51 |
| 11 | [assignment-11-demo.mp4](demos/assignment-11-demo.mp4) | 0:45 |
| 12 | [assignment-12-demo.mp4](demos/assignment-12-demo.mp4) | 0:43 |
| 13 | [assignment-13-demo.mp4](demos/assignment-13-demo.mp4) | 0:54 |
| 14 | [assignment-14-demo.mp4](demos/assignment-14-demo.mp4) | 1:14 |
| 15 | [assignment-15-demo.mp4](demos/assignment-15-demo.mp4) | 1:11 |
| 16 | [assignment-16-demo.mp4](demos/assignment-16-demo.mp4) | 0:42 |
| 17 and 20 | [assignment-17-20-demo.mp4](demos/assignment-17-20-demo.mp4) | 1:03 |
| 18 and 19 | [assignment-18-19-demo.mp4](demos/assignment-18-19-demo.mp4) | 1:25 |

## Milestones

### Assignment 1: static home
- Navy header with the app name, tagline and campus location; the name and an "Open till 11 PM" badge sit in a `flexDirection: 'row'` row
- Uncontrolled search `TextInput` with a placeholder
- `ScrollView` with a "Shop by Category" title and intro text
- All styles in `StyleSheet.create`, every string inside `<Text>`, screen wrapped in `SafeAreaView`

### Assignment 2: interactive search + category grid
- Search box is now controlled: `searchQuery` in `useState`, wired through `value` and `onChangeText`
- A ✕ clear button shows only while the box has text; "Searching for: …" appears when the trimmed text isn't empty (nothing is filtered yet)
- `src/data/categories.ts` exports a `Category` type and 6 campus categories
- `src/components/CategoryCard.tsx` is a reusable, accessible `Pressable` card taking `category` and `onPress(category)`
- Home builds a two-column `flexWrap` grid with `categories.map` (keyed by `id`); tapping a card shows an alert with its name

### Assignment 3: category navigation
- Root `src/app/_layout.tsx` is now a `Stack`; `src/app/(tabs)/_layout.tsx` holds the native Home/Explore tabs
- One dynamic screen, `src/app/category/[id].tsx`, reads `id` with `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find`
- Tapping a category runs `router.push` instead of showing an alert
- The header title is `category?.name ?? 'Category'`; an unknown ID shows "Category not found", and Back returns home

### Assignment 4: products + reusable cards
- `src/data/products.ts`: a typed `Product[]` of 11 items, linked to categories through `categoryId`
- `ProductCard` takes `product` and `onAdd: (product: Product) => void` and shows the image, name (2 lines max), pack size, `₹` price and ADD
- The category screen uses `products.filter(p => p.categoryId === id)`; ADD shows a product-specific "coming soon" alert, with no cart state

### Assignment 5: FlatList catalogue + empty/invalid states
- Product list is now a `FlatList` (`data`, `renderItem`, `keyExtractor={item => item.id}`, `numColumns={2}`, `columnWrapperStyle`)
- `ListHeaderComponent` shows the category name and item count
- `ListEmptyComponent` explains that a real category (Textbooks) has no stock yet
- An unknown ID returns early with a separate red "Category not found" screen, so empty and invalid look clearly different
- README now documents the navigation flow, folder tree, models and test scenarios

### Assignment 6: Supabase database
- New Supabase project with `public.category` and `public.products` (`database/schema.sql`)
- Identity primary keys, unique non-null category names, a numeric non-negative price, and a required `category_id` foreign key with `ON DELETE RESTRICT`
- RLS enabled on both tables, with no policies yet, so the guest key reads nothing (`[]`)
- Controlled constraint tests all rejected (`database/constraint-tests.sql`, results in `database/RESULTS.md`)
- The app is unchanged and still uses the local arrays

### Assignment 7: seed + SQL queries
- `database/seed.sql` adds the 6 original campus categories and 16 products, plus 1 product ("Highlighter Set") inserted by hand in the Table Editor: 17 in total
- Products per category: Stationery 5, Snacks 3, Study Gear 3, Bottles 3, Room Essentials 3, Textbooks 0. That gives odd counts for the grid and one valid empty category
- Products join to categories by name, so the seed works whatever ids Postgres generates
- Placeholder images are explicit `placehold.co/.../png` URLs, marked `TEMP` in the seed
- `database/queries.sql` covers listing, by-category, ILIKE, `price < 100`, sort, JOIN, LEFT JOIN + COUNT/GROUP BY and a targeted UPDATE; results are in `database/RESULTS.md`

### Assignment 8: secure Data API + Postman
- `database/permissions.sql`: `REVOKE ALL`, then `GRANT SELECT` to `anon`/`authenticated`, and one SELECT policy per table (products filtered on `is_available`)
- Verified with `has_table_privilege`: both roles can read and cannot insert, update or delete; RLS is still on
- Guest-key requests (`database/api-tests.txt`, key redacted): GET categories, GET products, filter by `category_id`, `price=lt.100&order=price.asc` all return 200
- A no-op PATCH of a price and a POST with the guest key both return `401 permission denied`, and the price is unchanged afterwards
- Setting a product's `is_available` to false hides it from guest reads, and restoring it brings it back

### Assignment 9: Expo + live Home categories
- Added `@supabase/supabase-js`. `utils/supabase.ts` builds the client from `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`, or exports `null` when they're missing
- `Category` moved to `src/types/category.ts`
- Home fetches `category` (`select('id,name,image')`) once per mount in `useEffect`, converts the numeric ids to strings, and ignores a response that arrives after unmount
- Home shows separate loading, error (including "not configured") and empty-catalogue states; the grid is still `CategoryCard`s built from fetched state, with no local fallback
- Search preview, clear button, tabs and category navigation are unchanged
- **Known limitation at this checkpoint:** the category screen still reads local products. Its local ids were changed to `1`–`6` to match the seeded database ids, so navigation from live categories still works. A10 removes the local data

### Assignment 10: live product catalogue
- `Product` moved to `src/types/product.ts` with `category_id`, replacing `categoryId` everywhere
- `category/[id].tsx` loads the category (`eq` + `maybeSingle`) and its products (`eq('category_id', id)`) together with `Promise.all`, and reloads when the route id changes
- Ids are converted to strings and `price` to a number; images come from the database URLs
- Loading, request error, not found and empty category are four separate screens. A non-numeric id is treated as not found, without a query
- Odd product counts get one layout-only spacer cell, so the last card keeps half width. It is never a product, and the header count only counts real products
- `src/data/` is deleted; Explore's counts also come from Supabase
- ADD still shows a product-specific "coming soon" alert. There is no cart, counter, auth or persistence
- **Image note:** pictures load from Unsplash and placehold.co over the network. Placeholders must be the `/png` form, because React Native's `Image` can't draw SVG. A dead third-party URL shows an empty image box but doesn't break the card

### Assignments 11–15: in-memory cart and shared state
- **State shape (`src/types/cart.ts`):** `CartItem = { product: Product; count: number }`. `product.quantity` is the package size text (e.g. `"750 ml"`), while `count` is how many units the shopper selected.
- **Single provider (`src/context/CartContext.tsx`):** `CartProvider` wraps the root `Stack` once in `src/app/_layout.tsx` so cart state survives navigation across Home, categories and `/cart`. `useCart()` throws if used outside the provider.
- **Action contracts (immutable, functional `setCartItems` updates):**
  - `addToCart(product)` — increments matching normalized `product.id` or appends `{ product, count: 1 }`.
  - `decrementQuantity(productId)` — subtracts 1, filters out the row at 0, and treats unknown IDs as a no-op.
  - `removeFromCart(productId)` — removes one unique row by ID without touching unrelated rows.
  - `clearCart()` — empties the basket (guarded by a confirmation `Alert` on `/cart`).
  - `getProductCount(productId)` — reads the selected count for one product (`0` if absent).
- **Derived totals:** `totalItems` and `totalAmount` are computed via `reduce` (`calculateCartTotals`) from `cartItems` — never stored in separate `useState`, so totals cannot drift from the basket rows.
- **UI surfaces:** `ProductCard` (`ADD` ↔ `− / count / +`), `FloatingCartBar` (hidden when empty, bottom clearance reserved on Home and Category), and `/cart` (`FlatList` of `CartItemRow` + Clear Cart confirmation + empty state with `Start Shopping`).
- **Persistence note:** The basket is intentionally **in memory only**. A full app restart resets it to empty, and no cart action writes to the Supabase catalogue tables.
- **Hardening fixes (A15):** Extracted `CartRowSeparator` in `src/app/cart.tsx` for stable separator identity, switched `use-color-scheme.web.ts` to `useSyncExternalStore` to satisfy `react-hooks/set-state-in-effect`, and stripped the incompatible `ref` prop in `app-tabs.web.tsx`.
### Assignments 16–20: authentication, protected profile and integrated QA
- **Auth flow diagram:**
  ```text
  Home account button ─▶ /profile (loading, no private flash)
                           ├─ no session ──▶ router.replace('/signup')
                           ├─ network error ─▶ Retry button
                           ├─ invalid session ─▶ Sign In Again (/signup)
                           └─ valid session + getUser() ─▶ display metadata, email, created date
                                                              └─ Log Out: signOut({ scope: 'local' })
                                                                          + clearCart()
                                                                          + router.replace('/signup')
  ```
- **Form & validation (`src/utils/authValidation.ts`, `src/app/signup.tsx`):** Single controlled screen switching between Sign Up (Full Name, Email, Password, Confirm Password) and Sign In (Email, Password). Trims name and email; **never trims passwords**. Mode switch clears password fields and errors. Duplicate submissions blocked with a synchronous `useRef` + `submitting` state.
- **Session gating (A17):** Only a response with a real `data.session` navigates to `/profile`. If `signUp` returns a user without a session (email confirmation enabled), a pending message is displayed instead of granting access.
- **Protected profile (A18–A19):** Checks `getSession()` then confirms identity server-side via `getUser()` on mount **and** every focus (`useFocusEffect`). User metadata is displayed for convenience only, never trusted for authorization.
- **Session persistence vs cart persistence (A19):** Native auth uses `@react-native-async-storage/async-storage` with `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`, and an `AppState` listener in `src/app/_layout.tsx` (cleaned up on unmount). Web uses Supabase's default browser storage. The classroom `AsyncStorage` setup is **not** a complete production security hardening solution. The shopping basket remains **in memory only** and is explicitly cleared on logout for shopper isolation.
- **Automated checks run (A20):**
  - Pure cart helper assertions (`addCartItem`, `decrementCartItem`, `removeCartItem`, `calculateCartTotals`) — **passed**
  - Pure auth validation assertions (blank, invalid email, short/mismatched password, sign-in without confirm, trimming rules) — **passed**
  - Secret scan (`git grep` for keys/tokens, `.env` untracked) — **passed**
  - `npm run lint` — **passed (0 errors, 0 warnings)**
  - `npx expo export --platform web` (Metro + React Compiler + SSR bundle for `/`, `/explore`, `/category/[id]`, `/cart`, `/signup`, `/profile`) — **passed (exit 0)**
  - `npx tsc --noEmit` — verified after updating stale local `.expo/types/router.d.ts` with `/cart`, `/signup`, `/profile`
- **Database permissions (`database/permissions.sql`):** Both `anon` and `authenticated` roles retain `SELECT`-only grants and read policies; no client role has `INSERT`, `UPDATE`, or `DELETE` privileges on `category` or `products`.
- **Known limitations / pending on-device QA:**
  - Not exercised on a device: the no-session signup message (email confirmation is off on the dev project), an expired or revoked session, and repeated taps while a request is pending.
  - Known scope boundary: no OTP/email verification flow, password reset, persistent cart, checkout, order creation, or payments.

### Test Matrix (A11–A20)

| # | Area | Scenario | Status |
|---|---|---|---|
| C1 | A11 | Double-add same product → 1 row, count 2 | Automated helper pass |
| C2 | A11 | Same display name, different ID → 2 rows | Automated helper pass |
| C3 | A12 | Rapid +5 after first ADD → count 6; decrement to 0 removes; unknown ID no-op | Automated helper pass |
| C4 | A13 | ₹50×2 + ₹30×1 → 3 items, ₹130.00; decrement ₹50 → 2 items, ₹80.00 | Automated helper pass |
| C5 | A14 | ₹80×2 + ₹25×3 → 5 units, 2 rows, ₹235.00; remove ₹80 → ₹75.00 | Automated helper pass |
| C6 | A11–A15 | On-device browse → multi-category add → `/cart` → remove, clear cancel/confirm, empty state; reload resets cart; empty category and offline messages | Passed on Pixel 8 emulator, 29 Dec 2026 |
| AU1 | A16 | Blank, malformed email, short/mismatched signup passwords rejected; spaces preserved in passwords | Automated helper pass |
| AU2 | A16–A17 | Blank/malformed/short/mismatched input blocked, mode switch, submit button reachable with keyboard open | Passed on emulator, 29 Dec 2026 (after the keyboard fix) |
| AU2b | A17 | Live signup and sign-in, wrong password, offline signup then retry | Passed on emulator, 29 Dec 2026 |
| AU3 | A18 | Guest tapping account lands on `/signup`; profile shows the signed-in user; offline profile shows Retry and recovers | Passed on emulator, 29 Dec 2026 |
| AU4 | A19 | Force-stop keeps the session; logout (online and offline) clears the cart; Back and deep link show no profile; a second account sees only its own data | Passed on emulator, 29 Dec 2026 (after the logout fix) |
| QA1 | A20 | `expo lint`, `expo export --platform web`, secret scan, `tsc --noEmit` | Passed |
| QA2 | A20 | Guest & authenticated catalogue reads allowed; writes denied | SQL/grants verified in `database/permissions.sql` + prior A8 run |

Device testing on 29 Dec found and fixed two layout bugs on Android: the floating cart bar on category screens was drawn under the system navigation buttons, and the Create Account button stayed half hidden behind the keyboard.

A third bug came out of the signed-in tests: logging out while offline showed "Couldn't sign out" even though the Supabase client had already removed the session, and left the basket in place. The app now checks whether a session remains before reporting a failure.

Confirm email is turned off on the development project so that signup returns a session.
