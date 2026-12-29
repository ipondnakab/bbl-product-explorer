# Product Explorer

This Expo project currently has placeholder screens for Products, Favorites, and Product Detail.

## Setup

Use Node.js 24 LTS (24.3.0 or later), Yarn Classic 1.22.22, and an iOS simulator or Android emulator.

```bash
yarn install --frozen-lockfile
yarn expo install --check
yarn start
```

Press `i` for iOS or `a` for Android in the Expo terminal. You can also run `yarn ios` or `yarn android` directly.

## Optional API configuration

The app defaults to `https://fakestoreapi.com/products`. To try another compatible API, run `cp .env.example .env.local`, edit `EXPO_PUBLIC_API_URL`, and reload the app. Set the base URL only. The client appends `/products`.

Expo embeds public variables in the app bundle. Keep credentials out of them. Git ignores local environment files and includes `.env.example`.

## Development

```bash
yarn typecheck
yarn test
yarn lint
yarn format
yarn format:check
```

Oxlint checks TypeScript, React hooks, and Jest tests. Run `yarn lint:fix` to apply automatic fixes. Oxfmt formats supported files with `yarn format`. Use `yarn format:check` to check formatting without writing changes.

## Project structure

The `@/` alias starts at the repository root. For example, `import { API_BASE_URL } from '@/src/config/api'` resolves to `src/config/api.ts`. Expo and TypeScript read the mapping from `tsconfig.json`, and Jest uses `moduleNameMapper` in `package.json`.

- `App.tsx` wraps the navigator in the TanStack Query provider.
- `src/navigation/` contains the native stack, bottom tabs, and route types. Product Detail accepts a numeric `productId`.
- `src/providers/QueryProvider.tsx` creates one query client per mounted app.
- `src/types/product.ts` defines the product data returned by Fake Store API.
- `__tests__/starter.test.ts` checks the Jest setup.

Tap a product to view its details. The detail screen looks up the selected ID in the shared products query. Returning to the Products tab preserves the scroll position. Favorites are still pending.
