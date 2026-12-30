# REZQNA Mobile Application | رزقنا

Independent React Native + Expo app for iOS and Android. The existing web marketplace is maintained separately and is unchanged by this project.

## Native development preview — v0.3.0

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

The repository is public. Never commit environment files, service-role keys, API secrets, customer data, signing keys or payment credentials. The app defaults to demo mode. Optional staging catalog mode uses anonymous read-only Supabase access; actual connection requires your approved staging URL and public client key. No payment providers or real notification services are connected. Test on devices and complete the missing flows before adding secured staging integrations. Review authorization and RLS before connecting a real database. Do not modify the live web marketplace or production database during mobile development.

Cairo font license: [Cairo-OFL.txt](prototype/assets/Cairo-OFL.txt).

## Staging catalog — read-only (v0.3.0)

The separate mobile repository now includes an optional anonymous catalog preview using the same table names and fields as the existing Rezqna website's catalog source. The default is still the original 40-screen demo, with no database connection. This release does not configure, deploy, migrate or write to the Lovable-managed project.

1. Open your **authorized staging Supabase project** and copy its project URL and client **publishable** key (or legacy `anon` key). If only production exists, stop and prepare staging first. Do not use admin/secret/service-role keys, database passwords or Stripe keys.
2. Copy `.env.example` to `.env` locally. The file is ignored by Git. Set:

```dotenv
EXPO_PUBLIC_REZQNA_MODE=catalog
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-STAGING-REF.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_CLIENT_KEY
```

3. Restart Metro with `npx expo start --clear`, using the same Expo login as your phone. A green read-only catalog banner replaces the demo marketplace. To return, set mode to `demo` and restart.

The catalog reads active stores, published products/services and approved translations using anonymous SELECT operations, matches UUIDs, reads images for visible products, and obtains one-hour signed URLs from the existing private `catalog-media` bucket. No Storage uploads/deletes, database inserts/updates/deletes, authentication sessions, orders or payments. The existing private image/RLS policies must allow anonymous access to **published** content only. Never make a private bucket public or broaden policies as a workaround. If a read fails, the app reports it instead of substituting fake items. Missing images get a placeholder, not a demo product image. A maximum of 1,000 stores and 1,000 products is read during this preview, and refresh is available.

**Validation**: run the model tests and both platform bundle exports. The real staging endpoint and its RLS policies have not been tested in this environment. Before a production connection, compare published items/prices/images to the website using authorized staging data; test paused/draft objects, RLS isolation of docs and other private content, no access to other accounts, and network failures. Review the managed database through Lovable with its existing schema instead of applying guessed migrations. Auth, carts, favorites, order placement, seller approval and financial operations must be separately integrated through existing account-scoped RPCs and server-side checks.
