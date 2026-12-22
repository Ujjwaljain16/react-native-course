# React Native Course: Assignments

My assignments for the React Native course (Expo SDK 58, React Native, TypeScript). Each week's work lives in its own folder, and every project runs on its own.

## Weeks

| Week | Classes | Topics | Folder | Assignments |
|---|---|---|---|---|
| 1 | 16–17 Nov | RN fundamentals: View, Text, SafeAreaView, StyleSheet, Flexbox, ScrollView, TextInput, useState, Pressable, Image, typed props | [`week-01-03-campusstore`](week-01-03-campusstore) | A1 static home, A2 search + category grid |
| 2 | 23 Nov | Expo Router (Stack + tabs), dynamic `[id]` routes, product models, `find`/`filter`, FlatList | [`week-01-03-campusstore`](week-01-03-campusstore) | A3 navigation, A4 products, A5 FlatList catalogue |
| 3 | 1–7 Dec | Supabase/PostgreSQL: tables, keys, constraints, seed + SQL queries, grants, RLS, Postman, supabase-js, `.env`, `useEffect` fetching, `Promise.all`, `maybeSingle` | [`week-01-03-campusstore`](week-01-03-campusstore) | A6 schema, A7 seed + SQL, A8 secure API, A9 live categories, A10 live products |
| 4 | — | React Context API, immutable cart state, derived totals, quantity stepper, FloatingCartBar, `/cart` screen | [`week-01-03-campusstore`](week-01-03-campusstore) | A11 cart context, A12 stepper, A13 floating bar, A14 cart screen, A15 hardening |
| 5 | — | Controlled forms, validation, Supabase Auth, protected `/profile`, AsyncStorage persistence, AppState token refresh, logout | [`week-01-03-campusstore`](week-01-03-campusstore) | A16 signup/sign-in form, A17 Auth API, A18 protected profile, A19 persistence + logout, A20 QA + docs |

CampusStore is built progressively across all 20 milestones in the same project. Its README has the architecture, navigation flow, state/auth diagrams, folder tree, TypeScript models, test scenarios and screenshots.

## Milestone tags

Each tag marks the commit where that assignment was finished:

| Tag | Assignment |
|---|---|
| `assignment-1` | Static home screen |
| `assignment-2` | Controlled search + data-driven category grid |
| `assignment-3` | Stack + tabs + dynamic category route |
| `assignment-4` | Typed products + ProductCard + filtering |
| `assignment-5` | Two-column FlatList + empty / not-found states |
| `assignment-6` | Supabase schema: tables, keys, constraints, RLS |
| `assignment-7` | Seeded campus catalogue + SQL query exercises |
| `assignment-8` | Read-only Data API: grants, policies, Postman / denied-write evidence |
| `assignment-9` | supabase-js client + live Home categories |
| `assignment-10` | Live category products, all local data removed |
| `assignment-11` | Shared CartContext + root CartProvider |
| `assignment-12` | ProductCard quantity stepper (`ADD` ↔ `− / count / +`) |
| `assignment-13` | Derived totals, FloatingCartBar, `/cart` placeholder |
| `assignment-14` | Interactive `/cart` FlatList, remove & Clear Cart confirmation |
| `assignment-15` | Hardened shopping flow, lint/type fixes, cart docs |
| `assignment-16` | Controlled `/signup` (signup + sign-in) form and validation |
| `assignment-17` | Supabase Auth (`signUp` / `signInWithPassword`) and session check |
| `assignment-18` | Protected `/profile` screen with `getSession` + `getUser` |
| `assignment-19` | Native AsyncStorage session persistence, AppState refresh, logout |
| `assignment-20` | Integrated QA, export/lint/type checks, updated docs |

Tags 1–5 are from before the project moved into this repo, so browsing them shows CampusStore at the repo root. Tags 6–10 show it in `week-01-02-campusstore/`, its name until it was renamed to `week-01-03-campusstore/` once Week 3 was done.

## Running a project

```bash
cd week-01-03-campusstore
npm install
cp .env.example .env   # add your Supabase URL + publishable key
npx expo start -c
```

Then press `a` for the Android emulator, or scan the QR code with Expo Go.
