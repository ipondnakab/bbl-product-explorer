# Product Explorer

A React Native app for the BBL Tech Dev Fest 2027 technical assignment. Browse the [Fake Store catalog](https://fakestoreapi.com/products), open product details, and save favorites on the device. No account, credentials, or paid services are required.

## Run locally

Use Node.js 24 (tested with 24.6.0), Yarn Classic 1.22.22, and one of the following:

- macOS with Xcode and an installed iOS Simulator runtime
- Android Studio with a configured Android emulator
- A physical device with Expo Go compatible with Expo SDK 57

From the repository root, install the locked dependencies and start Expo.

```sh
yarn install --frozen-lockfile
yarn expo install --check
yarn start
```

Press **i** for the iOS simulator or **a** for the Android emulator. On a physical device, connect to the same network and scan the QR code from the terminal. You can also start directly with `yarn ios` or `yarn android`.

### Optional API configuration

The default request is `GET https://fakestoreapi.com/products`. To use a compatible server, copy `.env.example` to `.env.local`, set `EXPO_PUBLIC_API_URL` to the base URL, and reload the app. The client appends `/products`. Leave the value blank to use Fake Store.

Expo bundles public variables with the app. Keep secrets out of them. Git ignores local environment files.

## Try the main flow

1. Open **Products** and pull down to refresh. Tap a card to see its full title, image, category, price, and description.
2. Tap **Add to Favorites**, then go back. The heart on that product should be filled and the Favorites badge should show the saved count.
3. Restart the app and open **Favorites**. Tap a saved card to reopen its details or tap its heart to remove it. Removing the last item reveals **Browse Products**.
4. To check error handling, interrupt access to the API while leaving Metro reachable. A failed refresh keeps the existing list. An initial load failure offers **Retry**. Restore connectivity and try again.

## Tests and checks

```sh
yarn test
yarn test --coverage
yarn typecheck
yarn lint
yarn format:check
```

Jest runs through `jest-expo`. React Native Testing Library exercises the screens and navigation. Tests mock network requests and AsyncStorage, so they run without the live API or a simulator. The suite covers retry, refresh recovery, malformed data, image fallback, cancellation, favorite synchronization, and storage failures.

Use `yarn lint:fix` for automatic Oxlint fixes and `yarn format` to format the project with Oxfmt.

## Architecture and decisions

The app uses Expo SDK 57, React Native 0.86.3, React 19.2.3, and strict TypeScript. The `@/` import alias resolves from the repository root.

| Location                                                            | Responsibility                                                                                                                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Navigation](src/navigation/RootNavigator.tsx)                      | React Navigation puts Products and Favorites in bottom tabs beneath a native stack. Both tabs open the same detail screen with a numeric `productId`.                                                               |
| [Products](src/features/products)                                   | Native Fetch validates the HTTP response and product fields. TanStack Query shares the catalog across screens. The detail screen looks up the selected ID in that catalog.                                          |
| [Favorites](src/features/favorites)                                 | Zustand stores one product per ID. Its persist middleware writes saved products to AsyncStorage. Favorites reads the query cache without starting a request and uses the saved copy when the catalog lacks an item. |
| [Shared components](src/components) and [theme](src/theme/index.ts) | React Native StyleSheet uses shared colors, spacing, typography, corner radii, and touch targets. Loading placeholders respect Reduce Motion.                                                                       |

The catalog stays fresh for 60 seconds. Pull-to-refresh requests new data immediately. Automatic retries are off so an initial failure shows **Retry** promptly. An empty response shows the empty list. Malformed product data fails the request, and a broken image shows a placeholder.

Favorite controls wait for local storage to load. If reading storage fails, the app keeps changes in memory for that session to avoid overwriting existing favorites. A failed write warns that changes may be lost after restart.

## Assumptions and limitations

- Product IDs are unique integers. Prices are displayed in US dollars with two decimal places.
- The full catalog loads in one request. The app assumes a small dataset and uses `FlatList` to render visible rows.
- Favorites are local to the device. Saved product details can be stale offline. Images are URLs, so offline image availability depends on the device cache.
- The app uses the starter’s portrait orientation and light appearance. Manual verification used Expo Go on an iPhone 16 simulator running iOS 18.6. Android has not been manually tested.
