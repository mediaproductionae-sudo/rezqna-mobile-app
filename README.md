# REZQNA Mobile Application | رزقنا

Independent React Native + Expo app for iOS and Android. The existing web marketplace is maintained separately and is unchanged by this project.

## Native development preview — v0.1.0

Use Node.js 22 LTS and npm. Clone the repository and run:

```sh
git clone https://github.com/mediaproductionae-sudo/rezqna-mobile-app.git
cd rezqna-mobile-app
npm ci
npx expo start
````

Use a compatible Expo Go version, or a development build if needed. On macOS with Xcode installed, run `npm run ios` for the iOS simulator; with Android Studio and an emulator, run `npm run android`.

- 27 native screens; Arabic by default with English language selection.
- 3.5-second animated opening, heritage imagery and animated category icons.
- Guest browsing, search, favorites, cart, unified buyer/seller registration, demo OTP, order checkout/tracking, initial seller dashboard and support.
- Registration is free; 5% sales commission per product unit; delivery commissions, ads and premium subscriptions to be determined.
- Support: support@rezqna.ae.
- All products, payments, verification, approvals, order states and accounts are simulated; local session data is temporary. Demo code: 123456. Do not enter real personal, payment or identity data.
- Advanced seller operations and the remaining design reference screens are future work. Full visual parity and physical device testing are still pending. Bundle identifiers and app icon are provisional.

## Verification

```sh
npm run typecheck
npm test
npx expo install --check
npm run export:ios
npm run export:android
````

TypeScript, the three model tests, dependency compatibility and both platform JavaScript bundle exports passed during implementation. These are not signed native builds and do not constitute App Store or Play Store release readiness.

## Approved interactive reference — V1.10

Open [prototype/index.html](prototype/index.html) locally in a browser. The original 40-screen design prototype and assets are retained under `prototype/`. No installation is required for the HTML prototype. This design reference is independent from the native app entry point.

## Security and next steps

The repository is public. Never commit environment files, service-role keys, API secrets, customer data, signing keys or payment credentials. The app is not connected to Supabase, payment providers or real notification services. Test on devices and complete the missing flows before adding secured staging integrations. Review authorization and RLS before connecting a real database. Do not modify the live web marketplace or production database during mobile development.

Cairo font license: [Cairo-OFL.txt](prototype/assets/Cairo-OFL.txt).
