# React Native Course: Assignments

My assignments for the React Native course (Expo SDK 58, React Native, TypeScript). Each week's work lives in its own folder, and every project runs on its own.

## Weeks

| Week | Classes | Topics | Folder | Assignments |
|---|---|---|---|---|
| 1 | 16–17 Nov | RN fundamentals: View, Text, SafeAreaView, StyleSheet, Flexbox, ScrollView, TextInput, useState, Pressable, Image, typed props | [`week-01-03-campusstore`](week-01-03-campusstore) | A1 static home, A2 search + category grid |
| 2 | 23 Nov | Expo Router (Stack + tabs), dynamic `[id]` routes, product models, `find`/`filter`, FlatList | [`week-01-03-campusstore`](week-01-03-campusstore) | A3 navigation, A4 products, A5 FlatList catalogue |
| 3 | 1–7 Dec | Supabase/PostgreSQL: tables, keys, constraints, seed + SQL queries, grants, RLS, Postman, supabase-js, `.env`, `useEffect` fetching, `Promise.all`, `maybeSingle` | [`week-01-03-campusstore`](week-01-03-campusstore) | A6 schema, A7 seed + SQL, A8 secure API, A9 live categories, A10 live products |

Weeks 1–3 share one project, **CampusStore**, a campus-essentials browsing app built up over ten milestones. Week 3 moves its catalogue from local arrays to a Supabase backend, as the brief says to continue the same project. Its README has the navigation flow, folder tree, TypeScript models, test scenarios and screenshots for every assignment.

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

Tags 1–5 are from before the project moved into this repo, so browsing them shows CampusStore at the repo root. Tags 6–10 show it in `week-01-02-campusstore/`, its name until it was renamed to `week-01-03-campusstore/` once Week 3 was done.

## Running a project

```bash
cd week-01-03-campusstore
npm install
cp .env.example .env   # add your Supabase URL + publishable key
npx expo start -c
```

Then press `a` for the Android emulator, or scan the QR code with Expo Go.
