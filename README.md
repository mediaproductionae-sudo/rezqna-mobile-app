# REZQNA Mobile Application | رزقنا

Independent React Native + Expo app for iOS and Android. The existing web marketplace is maintained separately and is unchanged by this project.

## Native development preview — v0.4.0

Use Node.js 22.13+ (22 LTS), 24.3+ (24 LTS), or a supported newer even-numbered Node.js release and npm. Expo SDK 58 is required for this version. Clone the repository and run:

```sh
git clone https://github.com/mediaproductionae-sudo/rezqna-mobile-app.git
cd rezqna-mobile-app
npm ci
npx expo start
````

Use compatible Expo Go SDK 58 and the same Expo account on iPhone and computer, or a development build if needed. Run `npx expo login` before starting. Existing local checkouts with uncommitted SDK edits should back up those edits or clone into a new directory rather than overwrite them. On macOS with Xcode installed, run `npm run ios` for the iOS simulator; with Android Studio and an emulator, run `npm run android`.

- 39 native route screens plus the animated splash (40 design screens); Arabic by default with English language selection.
- 3.5-second animated opening, heritage imagery and animated category icons.
- Guest browsing, search, favorites, cart, unified buyer/seller registration, demo OTP, order checkout/tracking, seller dashboard with product creation/edit, stock, demo order status, sales and settlement preview and support.
- Registration is free; 5% sales commission per product unit; delivery commissions, ads and premium subscriptions to be determined.
- Support: support@rezqna.ae.
- All products, payments, verification, approvals, order states and accounts are simulated; local session data is temporary. Demo code: 123456. Do not enter real personal, payment or identity data.
- The 12 additional design routes are implemented, including recovery, welcome/language, reviews, returns, seller approval documents, catalog, inventory, orders, finances and settlements. Seller demo data is separate from the buyer catalog and buyer orders; changes are temporary. Uploading, live authentication, real refunds, production payouts and catalog synchronization are not implemented. Visual parity and real-device testing of this release are still pending. Bundle identifiers and app icon are provisional.

## Quick test of the seller flow

Account → Join as seller → sign in / create account with mock details → verification code 123456 → demo store application → accept preview terms → submit → simulate approval. The approved seller tab bar offers Products, Orders and Earnings. Create a mock product, adjust stock, and progress a sample order through its statuses to see completed earnings update. No real account, charge or payout is created.

## Verification

```sh
npm run typecheck
npm test
npx expo install --check
npm run export:ios
npm run export:android
````

TypeScript, the model and seller tests, dependency compatibility and both platform JavaScript bundle exports passed during implementation. These are not signed native builds and do not constitute App Store or Play Store release readiness.

## Approved interactive reference — V1.10

Open [prototype/index.html](prototype/index.html) locally in a browser. The original 40-screen design prototype and assets are retained under `prototype/`. No installation is required for the HTML prototype. This design reference is independent from the native app entry point.

## Security and next steps

The repository is public. Never commit environment files, service-role keys, API secrets, customer data, signing keys or payment credentials. The app defaults to demo mode. Optional catalog mode uses only the versioned, public read-only REZQNA HTTPS API; no database key is required. No payment providers or real notification services are connected. Test on devices and complete the missing flows before adding secured staging integrations. Review authorization and RLS before connecting a real database. Do not modify the live web marketplace or production database during mobile development.

Cairo font license: [Cairo-OFL.txt](prototype/assets/Cairo-OFL.txt).

## Public catalog — read-only (v0.4.0)

Catalog mode replaces direct database access with the versioned API, using GET only on six documented routes: categories, stores, store details, store products, products and product details. It supports server-side search, filters, pagination, Arabic/English, AED minor-unit prices and expiring signed image links. It validates response shapes and displays errors or placeholders instead of demo items. There are no writes, login sessions, checkout or payments in this mode.

The demo remains the default. The current Lovable preview and production share a database; this is NOT isolated staging. This repository does not deploy or modify the website or its database. The API must be approved and reachable without Lovable editor authentication before real device testing. The provided preview returned HTTP 401 during integration, and production deployment has not been confirmed. Do not put editor credentials or a database key into the mobile app.

After approval and confirmed production publication, edit your local .env (copy .env.example if it does not exist):

```dotenv
EXPO_PUBLIC_REZQNA_MODE=catalog
EXPO_PUBLIC_REZQNA_API_URL=https://www.rezqna.ae/api/public/v1
```

An authorized publicly accessible preview endpoint of the documented Lovable format may be used instead. Restart with `npx expo start --clear`. Set mode to demo to return to the original interface. The previous EXPO_PUBLIC_SUPABASE_* settings are no longer used and should be removed from your local .env.

Before release: compare the actual API responses and image availability to the website on iOS and Android; test empty results, errors, expired links and network interruption. The backend report identifies existing direct store-column exposure outside the new API and absence of dedicated per-client rate limiting; address those separately before broader public launch. Secure authentication and write operations require separate implementation and testing.
