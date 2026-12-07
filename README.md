# React Native Course: Assignments

My assignments for the React Native course (Expo SDK 58, React Native, TypeScript). Each week's work lives in its own folder, and every project runs on its own.

## Weeks

| Week | Classes | Topics | Folder | Assignments |
|---|---|---|---|---|
| 1 | 16–17 Nov | RN fundamentals: View, Text, SafeAreaView, StyleSheet, Flexbox, ScrollView, TextInput, useState, Pressable, Image, typed props | [`week-01-02-campusstore`](week-01-02-campusstore) | A1 static home, A2 search + category grid |
| 2 | 23 Nov | Expo Router (Stack + tabs), dynamic `[id]` routes, product models, `find`/`filter`, FlatList | [`week-01-02-campusstore`](week-01-02-campusstore) | A3 navigation, A4 products, A5 FlatList catalogue |

Weeks 1 and 2 share one project, **CampusStore**, a campus-essentials browsing app built up over five milestones. Its README has the navigation flow, folder tree, TypeScript models, test scenarios and screenshots for every assignment.

## Milestone tags

Each tag marks the commit where that assignment was finished:

| Tag | Assignment |
|---|---|
| `assignment-1` | Static home screen |
| `assignment-2` | Controlled search + data-driven category grid |
| `assignment-3` | Stack + tabs + dynamic category route |
| `assignment-4` | Typed products + ProductCard + filtering |
| `assignment-5` | Two-column FlatList + empty / not-found states |

The tags are from before the project moved into this repo, so browsing a tag shows CampusStore at the repo root.

## Running a project

```bash
cd week-01-02-campusstore
npm install
npx expo start
```

Then press `a` for the Android emulator, or scan the QR code with Expo Go.
