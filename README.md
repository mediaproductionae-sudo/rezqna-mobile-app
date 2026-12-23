# REZQNA Mobile Application

Independent repository for the planned REZQNA iOS and Android app. The existing web marketplace is maintained separately.

## Approved interactive reference — V1.10

Open [prototype/index.html](prototype/index.html) locally in a browser after cloning or downloading this repository. All visual assets are included under `prototype/assets/`. No installation is required for this HTML prototype.

- 40 screen designs, Arabic (default) and English
- 3.5-second animated opening; automatic transition to the home screen
- Original REZQNA identity, Cairo font, heritage image and interactive animated categories
- Guest browsing, unified buyer/seller account and simulated seller approval
- Shopping, checkout, order tracking, seller dashboard and support
- Registration is free; 5% sales commission per product unit; delivery arrangements, ads and premium subscriptions to be determined
- Support: support@rezqna.ae

This is a design prototype only. All products, transactions, verification codes and approvals are simulated. It is **not a native mobile app** and has no live Supabase or payment integration. Do not use real personal, banking or identity data in the prototype.

## Planned implementation

React Native + Expo for iOS and Android. Native screens will be implemented against the approved reference and tested with a separate development environment before connecting to production. The current website repository and production database remain untouched.

## Security

This repository is public. Never commit environment files, service-role keys, API secrets, customer data or payment credentials. Client configuration must be separated from server-side secrets. Review authorization and RLS before connecting any real database.

Cairo font license: [Cairo-OFL.txt](prototype/assets/Cairo-OFL.txt).
